export interface CheckTokenResponse {

  data: {
    roles: string[];
    expiresIn: number;
    token: string;
    tokenType: string;
    username: string;
  };
  message: string;
  status: string;

}