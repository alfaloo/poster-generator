import { MasterSchema } from './master.schema.js'

export const EventPosterSchema = MasterSchema.pick({
  title:          true,
  subtitle:       true,
  dimensions:     true,
  colourPalette:  true,
  heroImage:      true,
  date:           true,
  location:       true,
  paragraph1:     true,
  contactDetails: true,
  link:           true,
}).required({
  title:         true,
  colourPalette: true,
})
