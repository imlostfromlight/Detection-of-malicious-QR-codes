from django.contrib.auth.models import User
from rest_framework import serializers
from .models import ScanResult


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('username', 'email', 'password')

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'date_joined')


class ScanResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanResult
        fields = (
            'id', 'scanned_at', 'input_type', 'raw_content',
            'verdict', 'threat_score',
            'heuristics_result', 'virustotal_result', 'google_safebrowsing_result',
        )
        read_only_fields = fields
