import { Arg, Ctx, Mutation, Query, Resolver, UseMiddleware } from "type-graphql";
import { CreateUserInput, UpdateUserInput } from "../dtos/input/user.input";
import { User } from "../generated/prisma/client";
import { GraphqlContext } from "../graphql/context";
import { GqlUser } from "../graphql/decorators/user.decorator";
import { isAuth } from "../middlewares/auth.middleware";
import { UserModel } from "../models/user.model";
import { UserService } from "../services/user.service";

@Resolver(() => UserModel)
@UseMiddleware(isAuth)
export class UserResolver {
  private userService = new UserService()

  @Mutation(() => UserModel)
  async createUser(
    @Arg('data', () => CreateUserInput) data: CreateUserInput
  ): Promise<UserModel> {
    return this.userService.createUser(data)
  }

  @Mutation(() => UserModel)
  async updateUser(
    @Arg('data', () => UpdateUserInput) data: UpdateUserInput,
    @GqlUser() user: User
  ): Promise<UserModel> {
    return this.userService.updateUser(user.id, data)
  }

  @Mutation(() => Boolean)
  async deleteUser(
    @Arg('id', () => String) id: string,
    @Ctx() ctx: GraphqlContext
  ): Promise<boolean> {
    if (ctx.user === id) {
      throw new Error('You cannot delete your own account')
    }

    return this.userService.deleteUser(id)
  }

  @Query(() => UserModel)
  async getUser(
    @Arg('id', () => String) id: string
  ): Promise<UserModel> {
    return this.userService.findUser(id)
  }

  @Query(() => [UserModel])
  async getUsers(): Promise<UserModel[]> {
    return this.userService.listUsers()
  }
}
