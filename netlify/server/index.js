// Netlify Server imports the existing Express app, which listens on process.env.PORT.
import '../../server/index.js';

export const config = {
  includedFiles: ['../../client/dist/**/*']
};
