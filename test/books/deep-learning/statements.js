// Statements that hold no number to recompute. Each was read on its own and given its truth value by hand.
const yes = `
A model with low loss on its training data can still do badly on new data.
In reinforcement learning by trial, the actions change which data comes next.
The learning rate is a hyperparameter: gradient steps do not set it.
Predicting the next word of a text needs no labels added by hand.
Grouping customers with no target given is unsupervised learning.
The loss is a number to be made small, chosen by us.
The validation score of the best of many settings is too rosy on average.
Scaling with the mean of all rows, before splitting, leaks from the validation rows.
With several photos of each patient, all photos of one patient belong in one fold.
Fit the scaler again inside every fold, on its training part.
For daily prices, validate on days after the training days.
`, no = `
A model with low loss on its training data does well on new data.
Predicting the next word of a text needs labels added by hand.
The learning rate is a parameter that gradient steps set.
Grouping customers with no target given is supervised learning.
In reinforcement learning by trial, the data is fixed before the agent acts.
The loss is found by training.
Fit the scaler once on all rows, then make the folds.
For daily prices, shuffle the days before making folds.
The validation score of the best of many settings is an unbiased estimate.
With several photos of each patient, spread each patient over all folds.
Scaling with the mean of all rows, before splitting, leaks nothing.
`, lines = (s) => s.split('\n').filter(Boolean);
export const read = Object.fromEntries([...lines(yes).map((s) => [s, true]), ...lines(no).map((s) => [s, false])]);
