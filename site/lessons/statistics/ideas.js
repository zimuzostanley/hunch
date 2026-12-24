// The lessons on single ideas, by part of the book.
import data from './ideas-data.js';
import sampling from './ideas-sampling.js';
import tests from './ideas-tests.js';
import models from './ideas-models.js';
import bayes from './ideas-bayes.js';

export default { ...data, ...sampling, ...tests, ...models, ...bayes };
