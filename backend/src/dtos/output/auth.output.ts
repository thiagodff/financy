import { Field, ObjectType } from "type-graphql"
import { UserModel } from "../../models/user.model"

@ObjectType()
abstract class AuthOutput {
  @Field(() => String)
  token!: string

  @Field(() => String)
  refreshToken!: string

  @Field(() => UserModel)
  user!: UserModel
}

@ObjectType()
export class RegisterOutput extends AuthOutput {}

@ObjectType()
export class LoginOutput extends AuthOutput {}
