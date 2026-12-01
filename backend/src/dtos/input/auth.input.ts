import { Field, InputType } from "type-graphql"
import { CreateUserInput } from "./user.input"

@InputType()
export class RegisterInput extends CreateUserInput {}

@InputType()
export class LoginInput {
  @Field(() => String)
  email!: string

  @Field(() => String)
  password!: string
}
