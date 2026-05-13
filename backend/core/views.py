from django.contrib.auth.models import User
from django.db.models import Count, Q
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import ScanResult
from .serializers import RegisterSerializer, ScanResultSerializer, UserSerializer
from .services import qr_decoder
from .services.scanner import run_full_scan


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def scan_url_view(request):
    content = request.data.get('content', '').strip()
    if not content:
        return Response({'error': 'content is required'}, status=status.HTTP_400_BAD_REQUEST)

    input_type = request.data.get('input_type', 'url')
    result = run_full_scan(content)

    scan = ScanResult.objects.create(
        user=request.user,
        input_type=input_type,
        raw_content=content,
        **result,
    )
    return Response(ScanResultSerializer(scan).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def scan_image_view(request):
    image_file = request.FILES.get('image')
    if not image_file:
        return Response({'error': 'image file is required'}, status=status.HTTP_400_BAD_REQUEST)

    content = qr_decoder.decode_qr_from_image(image_file)
    if not content:
        return Response(
            {'error': 'No QR code detected in the image'},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )

    result = run_full_scan(content)

    # Reset to start so Django can save it
    image_file.seek(0)
    scan = ScanResult.objects.create(
        user=request.user,
        input_type='image',
        raw_content=content,
        image=image_file,
        **result,
    )
    return Response(ScanResultSerializer(scan).data, status=status.HTTP_201_CREATED)


class ScanHistoryView(generics.ListAPIView):
    serializer_class = ScanResultSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ScanResult.objects.filter(user=self.request.user)


class ScanDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = ScanResultSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ScanResult.objects.filter(user=self.request.user)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def stats_view(request):
    qs = ScanResult.objects.filter(user=request.user)
    totals = qs.aggregate(
        total=Count('id'),
        safe=Count('id', filter=Q(verdict='safe')),
        suspicious=Count('id', filter=Q(verdict='suspicious')),
        malicious=Count('id', filter=Q(verdict='malicious')),
    )
    recent = ScanResultSerializer(qs[:5], many=True).data
    return Response({**totals, 'recent': recent})
