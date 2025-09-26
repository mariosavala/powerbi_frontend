export interface RefreshTokenResponse {
  data: {
    refreshToken: string;
    token: string;
  };
  message: string;
  status: string;
}
