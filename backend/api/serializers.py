from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Book, BookClub, Membership, Meeting, BookReview


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'bio', 'profile_picture', 'favorite_genres', 'date_joined']
        read_only_fields = ['id', 'date_joined']


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
        )
        return user


class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'isbn', 'description', 'cover_image', 'genre', 'published_year', 'created_at']
        read_only_fields = ['id', 'created_at']


class MembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Membership
        fields = ['user', 'role', 'joined_at']
        read_only_fields = ['joined_at']


class BookClubSerializer(serializers.ModelSerializer):
    members_count = serializers.SerializerMethodField()
    current_book = BookSerializer(read_only=True)
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = BookClub
        fields = [
            'id', 'name', 'description', 'created_by', 'current_book',
            'cover_image', 'is_private', 'max_members', 'genre_focus',
            'members_count', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by']

    def get_members_count(self, obj):
        return obj.members.count()


class BookClubCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookClub
        fields = ['name', 'description', 'is_private', 'max_members', 'genre_focus']

    def create(self, validated_data):
        request = self.context.get('request')
        club = BookClub.objects.create(created_by=request.user, **validated_data)
        Membership.objects.create(user=request.user, club=club, role='admin')
        return club


class MeetingSerializer(serializers.ModelSerializer):
    club_name = serializers.CharField(source='club.name', read_only=True)

    class Meta:
        model = Meeting
        fields = [
            'id', 'club', 'club_name', 'title', 'description',
            'scheduled_at', 'location', 'is_virtual', 'meeting_link',
            'created_by', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by', 'club_name']


class BookReviewSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = BookReview
        fields = ['id', 'user', 'book', 'rating', 'review_text', 'created_at']
        read_only_fields = ['id', 'created_at', 'user']

    def create(self, validated_data):
        request = self.context.get('request')
        return BookReview.objects.create(user=request.user, **validated_data)
