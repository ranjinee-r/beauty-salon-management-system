from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (Branch, CustomerProfile, StaffProfile, Attendance, Facility, Feedback, Complaint, Booking, AssignWork, Offer)
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        
        # Add custom claims
        token['username'] = user.username
        token['email'] = user.email
        token['first_name'] = user.first_name
        token['last_name'] = user.last_name
        token['usertype'] = user.usertype  
        
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        
        # Add user data to the response
        data['user'] = {
            'username': self.user.username,
            'email': self.user.email,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'usertype': self.user.usertype,
        }
        return data
    
Login = get_user_model()


class LoginSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    class Meta:
        model = Login
        fields = ("id", "username", "password", "first_name", "last_name", "email", "usertype")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = Login(**validated_data)
        user.set_password(password)
        user.save()
        return user


class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = "__all__"


class CustomerProfileSerializer(serializers.ModelSerializer):
    user = LoginSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(queryset=Login.objects.all(), write_only=True, source="user")

    class Meta:
        model = CustomerProfile
        fields = ("id", "user", "user_id", "phone_no", "joined_date")


class StaffProfileSerializer(serializers.ModelSerializer):
    user = LoginSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(queryset=Login.objects.all(), write_only=True, source="user")

    class Meta:
        model = StaffProfile
        fields = ("id", "user", "user_id", "fname", "lname", "email", "phone_no", "branch")


class AttendanceSerializer(serializers.ModelSerializer):
    staff = StaffProfileSerializer(read_only=True)  # nested staff info
    staff_id = serializers.PrimaryKeyRelatedField(
        queryset=StaffProfile.objects.all(),
        source='staff',
        write_only=True
    )

    class Meta:
        model = Attendance
        fields = ["id", "staff", "staff_id", "date_time_in", "date_time_out", "status"]


class FacilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Facility
        fields = "__all__"

    def create(self, validated_data):
        request = self.context.get("request")
        if request:
            # If staff user, assign their branch
            if hasattr(request.user, "staffprofile"):
                validated_data["branch"] = request.user.staffprofile.branch
            # If admin user, maybe branch is passed explicitly
            elif "branch" not in validated_data:
                raise serializers.ValidationError({"branch": "Branch must be specified"})
        return super().create(validated_data)


class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = "__all__"


class ComplaintSerializer(serializers.ModelSerializer):
    class Meta:
        model = Complaint
        fields = "__all__"


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = "__all__"


class AssignWorkSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssignWork
        fields = "__all__"


class OfferSerializer(serializers.ModelSerializer):
    class Meta:
        model = Offer
        fields = "__all__"