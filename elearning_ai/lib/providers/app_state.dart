import 'package:flutter/foundation.dart';

import '../models/user_role.dart';
import '../services/api_client.dart';

/// Lightweight application state that keeps track of authentication
/// and current user role. Uses ChangeNotifier for simplicity and because
/// it keeps the dependency footprint minimal.
class AppState extends ChangeNotifier {
  AppState({required ApiClient apiClient}) : _apiClient = apiClient;

  final ApiClient _apiClient;

  String? _token;
  UserRole _role = UserRole.child;
  bool _bootstrapped = false;

  String? get token => _token;
  UserRole get role => _role;
  bool get isAuthenticated => _token != null;
  bool get bootstrapped => _bootstrapped;

  Future<void> bootstrap() async {
    if (_bootstrapped) return;
    // Hook for reading secure storage or local cache.
    _bootstrapped = true;
    notifyListeners();
  }

  Future<void> signIn({required String token, required UserRole role}) async {
    _token = token;
    _role = role;
    _apiClient.updateAuthToken(token);
    notifyListeners();
  }

  void signOut() {
    _token = null;
    _apiClient.updateAuthToken(null);
    notifyListeners();
  }
}
