from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (BranchViewSet, CustomerProfileViewSet, StaffProfileViewSet,
                    AttendanceViewSet, FacilityViewSet, FeedbackViewSet,
                    ComplaintViewSet, BookingViewSet, AssignWorkViewSet,
                    OfferViewSet, RegisterView)
from rest_framework_simplejwt.views import TokenRefreshView
from .views import CustomTokenObtainPairView

router = DefaultRouter()
router.register(r"branches", BranchViewSet)
router.register(r"customers", CustomerProfileViewSet, basename="customers")
router.register(r"staffs", StaffProfileViewSet)
router.register(r"attendance", AttendanceViewSet)
router.register(r"facilities", FacilityViewSet)
router.register(r"feedback", FeedbackViewSet)
router.register(r"complaints", ComplaintViewSet)
router.register(r"bookings", BookingViewSet)
router.register(r"assignworks", AssignWorkViewSet)
router.register(r"offers", OfferViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("register/", RegisterView.as_view(), name="register"),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]