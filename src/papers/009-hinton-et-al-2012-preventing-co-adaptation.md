**Paper:** Hinton, Srivastava, Krizhevsky, Sutskever, Salakhutdinov, *Improving neural networks by preventing co-adaptation of feature detectors*. [arXiv:1207.0580](https://arxiv.org/abs/1207.0580)
**My code:** [First_Dropout.ipynb](https://github.com/sridhar-3009/Research-Papers-Implementation/blob/main/02-Training-Deep-Networks/009-Hinton-et-al-2012-Preventing-Co-adaptation/First_Dropout.ipynb)

> **In one sentence:** during training, switch off half of the hidden units at random, so that no unit can rely on the others, and the network overfits less.

## The problem

A big network with little data can memorize everything. The authors say this happens through **co-adaptation**: units make a "deal" with each other. Unit A makes a mistake, and unit B learns to correct exactly this mistake. This works on the training data, but on new data the deal breaks.

It is like a group project where each person can only do their work if all the others are there. If somebody might be missing every day, everybody has to learn to be useful alone.

## The trick

![Dropout](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/009-picture.png)

- **Training:** every hidden unit stays with probability $p = 0.5$. In each step it is another random half.
- **Test:** all units work, but the outgoing weights are multiplied by 0.5.

Why multiply? During training only half of the units talk. If all of them talk now, the next layer would hear everything twice as loud.

**Example:** a unit has output 4 and weight 0.6. During training it sends 2.4 half of the time and 0 the other half, so 1.2 on average. At test time it sends 4 · 0.3 = 1.2. ✔

## Why it works: a vote of many networks

Averaging many different networks almost always helps, but training them is expensive. With dropout every step trains a different small network. With $N$ hidden units there are $2^N$ of them, and they share their weights.

And now the beautiful part. For one hidden layer with softmax, the halved network is **exactly** the (normalized geometric) average of all $2^N$ networks:

- A small network with mask $m$ gives $\log P(k|m) = \sum_j m_j h_j w_{jk} - \log Z(m)$.
- Take the average over all masks. Each $m_j$ is 1 half of the time, so we get $\sum_j \frac12 h_jw_{jk}$ minus something that is the same for every class $k$.
- What is the same for every class disappears when we normalize.
- What is left is the softmax with **halved weights**. ∎

I checked it with 10 hidden units, where I can really try all 1024 networks:

![Average](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/009-average.png)

Average of 1024 networks: 0.081327, 0.901738, 0.016935. One halved network: the same numbers.

## Does it help?

150 training images and a network that is much too big (2 × 400 units), average of 6 runs:

![Overfitting](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/009-overfitting.png)

| | test error | test loss |
|---|---|---|
| no dropout | 8.5% | 0.44 |
| dropout 50% hidden | **6.4%** | 0.31 |
| + 20% of the inputs | **6.4%** | 0.30 |

## Max-norm

The second trick in the paper: if the incoming weights of a unit become longer than a limit, scale them back to this limit. Then even a big learning rate cannot make the weights explode.

![Max-norm](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/009-maxnorm.png)

## What do the units look at?

The incoming weights of 12 hidden units, drawn as 8×8 pictures:

![Features](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/009-features.png)

The paper shows clean pen strokes for dropout. In mine both rows look like noise.

## What I found

| Claim | My result |
|---|---|
| The test network is the average of all small networks | yes, up to rounding |
| Dropout reduces the test error | yes, 8.5% → 6.4%, better in all 6 runs |
| Dropping inputs too helps more | **no difference** in my test |
| Max-norm allows bigger learning rates | yes, at 1.0 it works with max-norm (12%) and breaks without (90%) |
| Features become clean strokes | **I could not see this**, my images are very small and I had only 150 |

On MNIST the paper goes from about 160 mistakes to about 110 (of 10,000).

## Questions to check yourself

1. Why is no scaling needed during training, but at test time?
2. How many small networks are there with 20 hidden units?
3. Would dropout help a network that cannot even learn its training data?
