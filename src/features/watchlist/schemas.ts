import { z } from 'zod';

// Save (watched: true) or remove (false) one product. Setting a state instead
// of toggling keeps a double click from undoing itself.
export const setWatchedSchema = z.object({
  productId: z.string().uuid('Invalid product'),
  watched: z.boolean(),
});
