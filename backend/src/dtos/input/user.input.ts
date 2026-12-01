import { IsEmail, Matches } from "class-validator"
import { Field, InputType } from "type-graphql"

@InputType()
export class UpdateUserInput {
  @Field(() => String, { nullable: true })
  @Matches(/\S/u, { message: 'name must contain a non-whitespace character' })
  name?: string | null

  @Field(() => String, { nullable: true })
  @IsEmail()
  email?: string | null

  @Field(() => String, { nullable: true })
  password?: string | null
}
