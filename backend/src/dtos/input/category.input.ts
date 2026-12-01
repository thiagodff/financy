import { Matches } from "class-validator"
import { Field, InputType } from "type-graphql"

const hexColor = /^#[0-9a-f]{6}$/i

@InputType()
export class CreateCategoryInput {
  @Field(() => String)
  @Matches(/\S/u)
  title!: string

  @Field(() => String, { nullable: true })
  description?: string | null

  @Field(() => String)
  @Matches(/\S/u)
  icon!: string

  @Field(() => String)
  @Matches(hexColor, { message: 'color must be a hexadecimal value in #RRGGBB format' })
  color!: string
}

@InputType()
export class UpdateCategoryInput {
  @Field(() => String, { nullable: true })
  @Matches(/\S/u)
  title?: string | null

  @Field(() => String, { nullable: true })
  description?: string | null

  @Field(() => String, { nullable: true })
  @Matches(/\S/u)
  icon?: string | null

  @Field(() => String, { nullable: true })
  @Matches(hexColor, { message: 'color must be a hexadecimal value in #RRGGBB format' })
  color?: string | null
}
