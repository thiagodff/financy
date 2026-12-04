import { Arg, Mutation, Resolver } from "type-graphql";
import { LoginInput, RefreshTokenInput, RegisterInput } from "../dtos/input/auth.input";
import { LoginOutput, RefreshTokenOutput, RegisterOutput } from "../dtos/output/auth.output";
import { AuthService } from "../services/auth.service";

@Resolver(() => RegisterOutput)
export class AuthResolver {
  private authService = new AuthService()

  @Mutation(() => LoginOutput)
  async login(
    @Arg('data', () => LoginInput) data: LoginInput
  ): Promise<LoginOutput> {
    return this.authService.login(data)
  }

  @Mutation(() => RegisterOutput)
  async register(
    @Arg('data', () => RegisterInput) data: RegisterInput
  ): Promise<RegisterOutput> {
    return this.authService.register(data)
  }

  @Mutation(() => RefreshTokenOutput)
  async refreshToken(
    @Arg('data', () => RefreshTokenInput) data: RefreshTokenInput
  ): Promise<RefreshTokenOutput> {
    return this.authService.refreshToken(data.refreshToken)
  }
}
