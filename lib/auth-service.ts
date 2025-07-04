import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  SignUpCommand,
  ConfirmSignUpCommand,
  ResendConfirmationCodeCommand,
  GetUserCommand,
  GlobalSignOutCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
} from "@aws-sdk/client-cognito-identity-provider"
import { cognitoConfig } from "./aws-config"

// Initialize Cognito client
const cognitoClient = new CognitoIdentityProviderClient({
  region: cognitoConfig.region,
})

export interface SignUpData {
  username: string
  name: string
  family_name: string
  email: string
  birthdate: string
  gender: string
  password: string
}

export interface SignInData {
  username: string
  password: string
}

export interface AuthTokens {
  accessToken: string
  idToken: string
  refreshToken: string
}

export interface UserInfo {
  username: string
  email: string
  name: string
  family_name: string
  birthdate: string
  gender: string
  email_verified: boolean
  groups: string[]
}

class AuthService {
  // Sign up a new user
  async signUp(userData: SignUpData): Promise<{ success: boolean; message: string }> {
    try {
      const command = new SignUpCommand({
        ClientId: cognitoConfig.userPoolWebClientId,
        Username: userData.username,
        Password: userData.password,
        UserAttributes: [
          { Name: "email", Value: userData.email },
          { Name: "name", Value: userData.name },
          { Name: "family_name", Value: userData.family_name },
          { Name: "birthdate", Value: userData.birthdate },
          { Name: "gender", Value: userData.gender },
        ],
      })

      const response = await cognitoClient.send(command)

      return {
        success: true,
        message: "Account created successfully. Please check your email for verification code.",
      }
    } catch (error: any) {
      console.error("Sign up error:", error)
      return {
        success: false,
        message: error.message || "Failed to create account. Please try again.",
      }
    }
  }

  // Sign in user
  async signIn(
    credentials: SignInData,
  ): Promise<{ success: boolean; tokens?: AuthTokens; user?: UserInfo; message: string }> {
    try {
      const command = new InitiateAuthCommand({
        ClientId: cognitoConfig.userPoolWebClientId,
        AuthFlow: "USER_PASSWORD_AUTH",
        AuthParameters: {
          USERNAME: credentials.username,
          PASSWORD: credentials.password,
        },
      })

      const response = await cognitoClient.send(command)

      if (response.AuthenticationResult) {
        const tokens: AuthTokens = {
          accessToken: response.AuthenticationResult.AccessToken!,
          idToken: response.AuthenticationResult.IdToken!,
          refreshToken: response.AuthenticationResult.RefreshToken!,
        }

        // Store tokens in localStorage
        this.storeTokens(tokens)

        // Get user info immediately after successful sign in
        const userResult = await this.getCurrentUser()

        return {
          success: true,
          tokens,
          user: userResult.success ? userResult.user : undefined,
          message: "Signed in successfully",
        }
      } else {
        return {
          success: false,
          message: "Authentication failed. Please try again.",
        }
      }
    } catch (error: any) {
      console.error("Sign in error:", error)
      return {
        success: false,
        message: error.message || "Failed to sign in. Please check your credentials.",
      }
    }
  }

  // Confirm sign up with OTP
  async confirmSignUp(username: string, confirmationCode: string): Promise<{ success: boolean; message: string }> {
    try {
      const command = new ConfirmSignUpCommand({
        ClientId: cognitoConfig.userPoolWebClientId,
        Username: username,
        ConfirmationCode: confirmationCode,
      })

      await cognitoClient.send(command)

      return {
        success: true,
        message: "Account verified successfully",
      }
    } catch (error: any) {
      console.error("Confirm sign up error:", error)
      return {
        success: false,
        message: error.message || "Invalid verification code. Please try again.",
      }
    }
  }

  // Resend confirmation code
  async resendConfirmationCode(username: string): Promise<{ success: boolean; message: string }> {
    try {
      const command = new ResendConfirmationCodeCommand({
        ClientId: cognitoConfig.userPoolWebClientId,
        Username: username,
      })

      await cognitoClient.send(command)

      return {
        success: true,
        message: "Verification code sent successfully",
      }
    } catch (error: any) {
      console.error("Resend confirmation code error:", error)
      return {
        success: false,
        message: error.message || "Failed to resend verification code.",
      }
    }
  }

  // Forgot password - initiate reset
  async forgotPassword(username: string): Promise<{ success: boolean; message: string }> {
    try {
      const command = new ForgotPasswordCommand({
        ClientId: cognitoConfig.userPoolWebClientId,
        Username: username,
      })

      await cognitoClient.send(command)

      return {
        success: true,
        message: "Password reset code sent to your email address",
      }
    } catch (error: any) {
      console.error("Forgot password error:", error)
      return {
        success: false,
        message: error.message || "Failed to send password reset code. Please try again.",
      }
    }
  }

  // Confirm forgot password - reset with code
  async confirmForgotPassword(
    username: string,
    confirmationCode: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const command = new ConfirmForgotPasswordCommand({
        ClientId: cognitoConfig.userPoolWebClientId,
        Username: username,
        ConfirmationCode: confirmationCode,
        Password: newPassword,
      })

      await cognitoClient.send(command)

      return {
        success: true,
        message: "Password reset successfully. You can now sign in with your new password.",
      }
    } catch (error: any) {
      console.error("Confirm forgot password error:", error)
      return {
        success: false,
        message: error.message || "Failed to reset password. Please check your code and try again.",
      }
    }
  }

  // Get current user info with groups
  async getCurrentUser(): Promise<{ success: boolean; user?: UserInfo; message: string }> {
    try {
      const tokens = this.getStoredTokens()
      if (!tokens) {
        return {
          success: false,
          message: "No authentication tokens found",
        }
      }

      const command = new GetUserCommand({
        AccessToken: tokens.accessToken,
      })

      const response = await cognitoClient.send(command)

      const userAttributes = response.UserAttributes || []
      const getAttribute = (name: string) => userAttributes.find((attr) => attr.Name === name)?.Value || ""

      // Extract groups from ID token
      const groups = this.extractGroupsFromToken(tokens.idToken)

      const user: UserInfo = {
        username: response.Username || "",
        email: getAttribute("email"),
        name: getAttribute("name"),
        family_name: getAttribute("family_name"),
        birthdate: getAttribute("birthdate"),
        gender: getAttribute("gender"),
        email_verified: getAttribute("email_verified") === "true",
        groups,
      }

      return {
        success: true,
        user,
        message: "User info retrieved successfully",
      }
    } catch (error: any) {
      console.error("Get current user error:", error)

      // If token is invalid, clear stored tokens
      if (error.name === "NotAuthorizedException") {
        this.clearTokens()
      }

      return {
        success: false,
        message: error.message || "Failed to get user information",
      }
    }
  }

  // Extract groups from JWT token
  private extractGroupsFromToken(idToken: string): string[] {
    try {
      // Decode JWT token (without verification for client-side)
      const payload = JSON.parse(atob(idToken.split(".")[1]))
      return payload["cognito:groups"] || []
    } catch (error) {
      console.error("Error extracting groups from token:", error)
      return []
    }
  }

  // Check if user has specific role
  hasRole(user: UserInfo | null, role: string): boolean {
    return user?.groups?.includes(role) || false
  }

  // Check if user is coach
  isCoach(user: UserInfo | null): boolean {
    return this.hasRole(user, "coaches")
  }

  // Check if user is employee
  isEmployee(user: UserInfo | null): boolean {
    return this.hasRole(user, "employees")
  }

  // Sign out user
  async signOut(): Promise<{ success: boolean; message: string }> {
    try {
      const tokens = this.getStoredTokens()
      if (tokens) {
        const command = new GlobalSignOutCommand({
          AccessToken: tokens.accessToken,
        })

        await cognitoClient.send(command)
      }

      // Clear stored tokens regardless of API call success
      this.clearTokens()

      return {
        success: true,
        message: "Signed out successfully",
      }
    } catch (error: any) {
      console.error("Sign out error:", error)

      // Clear tokens even if sign out fails
      this.clearTokens()

      return {
        success: true, // Still return success since tokens are cleared
        message: "Signed out successfully",
      }
    }
  }

  // Token management
  private storeTokens(tokens: AuthTokens): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_tokens", JSON.stringify(tokens))
    }
  }

  getStoredTokens(): AuthTokens | null {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("auth_tokens")
      return stored ? JSON.parse(stored) : null
    }
    return null
  }

  clearTokens(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_tokens")
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const tokens = this.getStoredTokens()
    return !!tokens?.accessToken
  }

  // Get access token for API calls
  getAccessToken(): string | null {
    const tokens = this.getStoredTokens()
    return tokens?.accessToken || null
  }
}

export const authService = new AuthService()
