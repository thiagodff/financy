import { Field, InputType } from "type-graphql"

@InputType()
export class RegisterInput {
  @Field(() => String)
  name!: string

  @Field(() => String)
  email!: string

  @Field(() => String)
  // @isStringObject() -> como passamos validate false não precisa
  password!: string
}
