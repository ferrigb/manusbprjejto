export interface PlatformIntegrationService {
  getGamesAndAchievements(providerUserId: string, accessToken: string): Promise<any>;
  // Outros métodos como syncIncremental, handleRateLimits, etc.
}

