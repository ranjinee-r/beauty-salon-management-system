from django.db import models
from django.conf import settings
from django.contrib.auth.models import AbstractUser


class Login(AbstractUser):
    USER_TYPES = (
        ("ADMIN", "Admin"),
        ("BRANCH", "Branch"),
        ("STAFF", "Staff"),
        ("PUBLIC", "Public"),
    )
    usertype = models.CharField(max_length=20, choices=USER_TYPES, default="PUBLIC")

    def __str__(self):
        return f"{self.username} ({self.usertype})"


class Branch(models.Model):
    # branch_id -> pk
    admin = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="managed_branches")  # login_id
    branch_name = models.CharField(max_length=200)
    place = models.CharField(max_length=200, blank=True)
    post = models.CharField(max_length=100, blank=True)
    district = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.branch_name


class CustomerProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="customer_profile")
    phone_no = models.CharField(max_length=20, blank=True, null=True)
    joined_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return self.user.get_full_name() or self.user.username


class StaffProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="staff_profile")
    fname = models.CharField(max_length=150)
    lname = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)
    phone_no = models.CharField(max_length=20, blank=True)
    branch = models.ForeignKey(Branch, on_delete=models.SET_NULL, null=True, blank=True, related_name="staffs")

    def __str__(self):
        return f"{self.fname} {self.lname or ''}".strip()


class Attendance(models.Model):
    staff = models.ForeignKey(StaffProfile, on_delete=models.CASCADE, related_name="attendances")
    date_time_in = models.DateTimeField()
    date_time_out = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=50, choices=(("PRESENT", "Present"), ("ABSENT", "Absent"), ("LEAVE", "Leave")), default="PRESENT")

    def __str__(self):
        return f"{self.staff} - {self.date_time_in.date()}"


class Facility(models.Model):
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="facilities")  # branch_id
    facilities = models.TextField()  # description/list of facilities

    def __str__(self):
        return f"{self.branch.branch_name} facility"


class Feedback(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="feedbacks")
    details = models.TextField()
    status = models.CharField(max_length=50, choices=(("NEW", "New"), ("SEEN", "Seen"), ("RESOLVED", "Resolved")), default="NEW")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Feedback #{self.id}"


class Complaint(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="complaints")
    details = models.TextField()
    reply = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, choices=(("NEW", "New"), ("REPLIED", "Replied"), ("CLOSED", "Closed")), default="NEW")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Complaint #{self.id}"


class Booking(models.Model):
    STATUS = (
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("CANCELLED", "Cancelled"),
        ("COMPLETED", "Completed"),
    )
    # id is auto
    date = models.DateField()   # booking date
    time = models.TimeField()   # booking time
    name = models.CharField(max_length=255)  # name of person who booked (could be guest)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="bookings")  # user_id
    details = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS, default="PENDING")
    branch = models.ForeignKey(Branch, on_delete=models.SET_NULL, null=True, blank=True, related_name="bookings")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Booking #{self.id} - {self.name} ({self.date} {self.time})"


class AssignWork(models.Model):
    STATUS = (
        ("PENDING", "Pending"),
        ("INPROGRESS", "In Progress"),
        ("DONE", "Done"),
    )
    staff = models.ForeignKey(StaffProfile, on_delete=models.CASCADE, related_name="assigned_works")  # staff_id
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="assigned_works")  # booking_id
    status = models.CharField(max_length=20, choices=STATUS, default="PENDING")
    date = models.DateField()

    def __str__(self):
        return f"Work {self.id} -> {self.staff}"


class Offer(models.Model):
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="offers")
    offers = models.TextField()
    from_date = models.DateField()
    to_date = models.DateField()
    status = models.CharField(max_length=20, choices=(("ACTIVE", "Active"), ("INACTIVE", "Inactive")), default="ACTIVE")

    def __str__(self):
        return f"Offer #{self.id} - {self.branch.branch_name}"
