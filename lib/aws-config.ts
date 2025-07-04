// AWS Cognito configuration
export const cognitoConfig = {
  region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
  userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || "",
  userPoolWebClientId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID || "",
}

// Validate configuration
export const validateCognitoConfig = () => {
  if (!cognitoConfig.userPoolId || !cognitoConfig.userPoolWebClientId) {
    console.warn("AWS Cognito configuration is missing. Please set environment variables.")
    return false
  }
  return true
}
