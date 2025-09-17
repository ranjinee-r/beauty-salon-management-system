from django.contrib import admin
from django.contrib.auth import get_user_model
from .models import (Branch, CustomerProfile, StaffProfile, Attendance, Facility, Feedback, Complaint, Booking, AssignWork, Offer)

Login = get_user_model()

admin.site.register(Login)
admin.site.register(Branch)
admin.site.register(CustomerProfile)
admin.site.register(StaffProfile)
admin.site.register(Attendance)
admin.site.register(Facility)
admin.site.register(Feedback)
admin.site.register(Complaint)
admin.site.register(Booking)
admin.site.register(AssignWork)
admin.site.register(Offer)
