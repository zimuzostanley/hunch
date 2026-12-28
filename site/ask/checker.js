// Runs a picture for the first time, on a thread that can be stopped if it never ends.
import 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.js';
import { look } from './check.js';
self.onmessage = ({ data }) => self.postMessage(look(data, self.katex));
self.postMessage('ready');
