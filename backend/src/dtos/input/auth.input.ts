import { IsEmail, Matches } from "class-validator"
import { Field, InputType } from "type-graphql"

@InputType()
export class RegisterInput {
  @Field(() => String)
  @Matches(/\S/u, { message: 'name must contain a non-whitespace character' })
  name!: string

  @Field(() => String)
  @IsEmail()
  email!: string

  @Field(() => String)
  password!: string
}

@InputType()
export class LoginInput {
  @Field(() => String)
  email!: string

  @Field(() => String)
  password!: string
}
