import { Arg, Mutation, Query, Resolver, UseMiddleware } from "type-graphql";
import { UpdateUserInput } from "../dtos/input/user.input";
import { User } from "../generated/prisma/client";
import { GqlUser } from "../graphql/decorators/user.decorator";
import { isAuth } from "../middlewares/auth.middleware";
import { UserModel } from "../models/user.model";
import { UserService } from "../services/user.service";

@Resolver(() => UserModel)
@UseMiddleware(isAuth)
export class UserResolver {
  private userService = new UserService()

  @Mutation(() => UserModel)
  async updateUser(
    @Arg('data', () => UpdateUserInput) data: UpdateUserInput,
    @GqlUser() user: User
  ): Promise<UserModel> {
    return this.userService.updateUser(user.id, data)
  }

  @Query(() => UserModel)
  async getUser(
    @GqlUser() user: User
  ): Promise<UserModel> {
    return this.userService.findUser(user.id)
  }
}
