from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated, AllowAny

from .models import (Branch, CustomerProfile, StaffProfile, Attendance, Facility, Feedback, Complaint, Booking, AssignWork, Offer)
from .serializers import (LoginSerializer, BranchSerializer, CustomerProfileSerializer, StaffProfileSerializer, AttendanceSerializer, FacilitySerializer, FeedbackSerializer, ComplaintSerializer, BookingSerializer, AssignWorkSerializer, OfferSerializer)
from .permissions import IsAdminUserType, IsBranchUserType, IsStaffUserType

# Add this custom permission for admin or branch
from rest_framework.permissions import BasePermission

class IsAdminOrBranchUserType(BasePermission):
    def has_permission(self, request, view):
        return hasattr(request.user, "usertype") and request.user.usertype in ["ADMIN", "BRANCH"]

from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    
Login = get_user_model()

# Registration endpoint for different usertypes (public & staff creation)
from rest_framework.views import APIView

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data.copy()
        serializer = LoginSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Save email if provided
        if 'email' in data:
            user.email = data['email']
            user.save()

        # Create profile if staff or public
        if user.usertype == "PUBLIC":
            CustomerProfile.objects.create(user=user)
        elif user.usertype == "STAFF":
            branch_id = data.get("branch")
            branch = None
            if branch_id:
                try:
                    branch = Branch.objects.get(id=branch_id)
                except Branch.DoesNotExist:
                    pass
            StaffProfile.objects.create(
                user=user,
                fname=user.first_name or "",
                lname=user.last_name or "",
                phone_no=data.get("phone_no", ""),
                email=data.get("email", ""),
                branch=branch
            )

        return Response(LoginSerializer(user).data, status=status.HTTP_201_CREATED)
    
class BranchViewSet(viewsets.ModelViewSet):
    queryset = Branch.objects.all()
    serializer_class = BranchSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminUserType()]
        return [IsAuthenticated()]

class CustomerProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CustomerProfile.objects.select_related("user").all()
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsAuthenticated, IsAdminUserType]

class StaffProfileViewSet(viewsets.ModelViewSet):
    queryset = StaffProfile.objects.select_related("user").all()
    serializer_class = StaffProfileSerializer

    def get_permissions(self):
        if self.action in ("create", "destroy", "update", "partial_update"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        return [IsAuthenticated()]

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.select_related("staff").all()
    serializer_class = AttendanceSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        return [IsAuthenticated()]

    def partial_update(self, request, *args, **kwargs):
        """Allow PATCH with only the fields provided (e.g., date_time_out)."""
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

class FacilityViewSet(viewsets.ModelViewSet):
    queryset = Facility.objects.all()
    serializer_class = FacilitySerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        return [AllowAny()]

class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.all().order_by("-created_at")
    serializer_class = FeedbackSerializer

    def get_permissions(self):
        if self.action in ("create",):
            return [AllowAny()]
        return [IsAuthenticated()]

class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all().order_by("-created_at")
    serializer_class = ComplaintSerializer

    def get_permissions(self):
        if self.action in ("reply", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        if self.action == "create":
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def reply(self, request, pk=None):
        complaint = self.get_object()
        reply_text = request.data.get("reply")
        if not reply_text:
            return Response({"detail": "reply is required"}, status=status.HTTP_400_BAD_REQUEST)
        complaint.reply = reply_text
        complaint.status = "REPLIED"
        complaint.save()
        return Response(self.get_serializer(complaint).data)

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all().order_by("-created_at")
    serializer_class = BookingSerializer

    def get_permissions(self):
        if self.action in ("create",):
            return [AllowAny()]
        if self.action in ("approve", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        return [IsAuthenticated()]

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        booking = self.get_object()
        booking.status = "APPROVED"
        booking.save()
        return Response(self.get_serializer(booking).data)

class AssignWorkViewSet(viewsets.ModelViewSet):
    queryset = AssignWork.objects.select_related("staff", "booking").all()
    serializer_class = AssignWorkSerializer

    def get_permissions(self):
        if self.action in ("create", "assign", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        return [IsAuthenticated()]

    @action(detail=True, methods=["post"])
    def update_status(self, request, pk=None):
        work = self.get_object()
        new_status = request.data.get("status")
        if new_status not in dict(AssignWork.STATUS).keys():
            return Response({"detail": "invalid status"}, status=status.HTTP_400_BAD_REQUEST)
        work.status = new_status
        work.save()
        return Response(self.get_serializer(work).data)

class OfferViewSet(viewsets.ModelViewSet):
    queryset = Offer.objects.all().order_by("-from_date")
    serializer_class = OfferSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrBranchUserType()]
        return [AllowAny()]