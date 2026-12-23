import 'dart:convert';

class UserSession {
  final String id;
  final String name;
  final String? email;
  final String? phone;
  final bool isGuest;
  final String? avatarUrl;
  final DateTime createdAt;

  UserSession({
    required this.id,
    required this.name,
    this.email,
    this.phone,
    this.isGuest = false,
    this.avatarUrl,
    DateTime? createdAt,
  }) : createdAt = createdAt ?? DateTime.now();

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phone': phone,
      'isGuest': isGuest,
      'avatarUrl': avatarUrl,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  factory UserSession.fromMap(Map<String, dynamic> map) {
    return UserSession(
      id: map['id'] ?? '',
      name: map['name'] ?? 'Traveller',
      email: map['email'],
      phone: map['phone'],
      isGuest: map['isGuest'] ?? false,
      avatarUrl: map['avatarUrl'],
      createdAt: map['createdAt'] != null
          ? DateTime.tryParse(map['createdAt']) ?? DateTime.now()
          : DateTime.now(),
    );
  }

  String toJson() => jsonEncode(toMap());

  factory UserSession.fromJson(String source) =>
      UserSession.fromMap(jsonDecode(source));
}

