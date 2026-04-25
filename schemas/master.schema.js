import { z } from 'zod'

const Dimensions = z.union([
  z.object({ width: z.number(), height: z.number() }),
  z.enum(['A4', 'A3', 'A5', '16:9', '4:3', '1:1', '9:16']),
])

const ColourPalette = z.union([
  z.enum(['midnight', 'terracotta', 'neon', 'coral', 'sage', 'monochrome']),
  z.object({
    primary:    z.string().regex(/^#[0-9a-fA-F]{6}$/),
    secondary:  z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accent:     z.string().regex(/^#[0-9a-fA-F]{6}$/),
    background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    text:       z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
])

const ImageField = z.object({
  src: z.string(),
  alt: z.string().optional(),
  fit: z.enum(['cover', 'contain', 'fill']).default('cover'),
})

const ContactDetails = z.object({
  name:         z.string().optional(),
  phone:        z.string().optional(),
  email:        z.string().optional(),
  organisation: z.string().optional(),
  address:      z.string().optional(),
})

export const MasterSchema = z.object({
  title:       z.string(),
  subtitle:    z.string().optional(),

  dimensions:  Dimensions.default('A4'),
  orientation: z.enum(['portrait', 'landscape']).default('portrait'),

  colourPalette: ColourPalette,

  text1:       z.string().optional(),
  text2:       z.string().optional(),
  text3:       z.string().optional(),
  text4:       z.string().optional(),
  text5:       z.string().optional(),
  paragraph1:  z.string().optional(),
  paragraph2:  z.string().optional(),
  paragraph3:  z.string().optional(),
  paragraph4:  z.string().optional(),
  paragraph5:  z.string().optional(),

  heroImage:         ImageField.optional(),
  heroImageCaption:  z.string().optional(),
  subImage1:         ImageField.optional(),
  subImageCaption1:  z.string().optional(),
  subImage2:         ImageField.optional(),
  subImageCaption2:  z.string().optional(),
  subImage3:         ImageField.optional(),
  subImageCaption3:  z.string().optional(),
  subImage4:         ImageField.optional(),
  subImageCaption4:  z.string().optional(),
  subImage5:         ImageField.optional(),
  subImageCaption5:  z.string().optional(),

  contactDetails: ContactDetails.optional(),
  link:           z.string().url().optional(),
  date:           z.string().optional(),
  location:       z.string().optional(),
  tags:           z.array(z.string()).optional(),
})
