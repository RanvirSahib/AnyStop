class InquiryContact {
  final String id;
  final String title;
  final String location;
  final String phone;
  final String displayPhone;
  final String category; // 'depot' | 'inquiry' | 'private'
  final String? timings;
  final String notes;

  const InquiryContact({
    required this.id,
    required this.title,
    required this.location,
    required this.phone,
    required this.displayPhone,
    required this.category,
    this.timings,
    required this.notes,
  });
}

