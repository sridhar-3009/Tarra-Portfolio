**Paper:** Srivastava, Hinton, Krizhevsky, Sutskever, Salakhutdinov, *Dropout: A Simple Way to Prevent Neural Networks from Overfitting*, JMLR 15. [pdf](https://jmlr.org/papers/volume15/srivastava14a/srivastava14a.pdf)
**My code:** [Dropout.ipynb](https://github.com/sridhar-3009/Research-Papers-Implementation/blob/main/02-Training-Deep-Networks/010-Srivastava-et-al-2014-Dropout/Dropout.ipynb)

> **In one sentence:** the same idea as paper 009, but now with answers to the practical questions: how much, when, and why.

Please read [009](/papers/009-hinton-et-al-2012-preventing-co-adaptation) first, the basic idea is explained there.

## Inverted dropout

In paper 009 we scale the weights at **test** time. Today most people do it the other way and scale during **training**:

$$\tilde h = \frac{r \odot h}{p}, \qquad r_j = 1 \text{ with probability } p$$

**Example** with $p = 0.5$: a unit with output 4 sends 8 or 0. The average is 4, the same as at test time. So at test time nothing has to change.

⚠️ In the paper $p$ means **keep**. In PyTorch `nn.Dropout(p)` means **drop**.

## Question 1: how many units should we keep?

![Keep](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/010-keep.png)

- Very few (5 to 10%): there is almost no network left, it cannot even learn the training data.
- 20 to 80%: all good.
- 100% (no dropout): overfitting. 0% training error, but the highest test error on the right side.

If I keep fewer units, I should make the network **wider**. The rule in the paper: if $n$ units are right without dropout, use $n/p$ with dropout.

## Question 2: with how much data?

![Data size](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/010-datasize.png)

| training images | without | with dropout |
|---|---|---|
| 20 | 37.4% | 34.4% |
| 100 | 12.8% | 11.2% |
| 400 | 4.0% | 3.2% |
| 1200 | 2.1% | 1.7% |

With more data there is less overfitting, so there is less to fix.

## Question 3: is the quick test rule good enough?

The exact way would be: keep dropout on at test time, ask many random networks and average. I tried it:

![Monte Carlo](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/010-montecarlo.png)

About 50 networks are needed to come close to the one quick pass. So the quick rule is a very good deal. (For deep networks it is only an approximation, the exact proof in 009 is for one layer.)

## Question 4: does it change the hidden units?

![Sparse](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/010-sparse.png)

A bit more units are silent: 60% zeros instead of 50%. The paper sees a much stronger effect.

## Question 5: what is it in math?

Take a linear model and drop inputs at random. For one example, use the rule $E[A^2] = E[A]^2 + Var(A)$:

$$E\Big[\big(y - \sum_j r_jx_jw_j\big)^2\Big] = \underbrace{\Big(y - p\sum_j x_jw_j\Big)^2}_{\text{normal error}} + \underbrace{p(1-p)\sum_j x_j^2w_j^2}_{\text{penalty on big weights}}$$

The second part comes from $Var(r_j) = p(1-p)$. This is **ridge regression** (weight decay), where each weight is punished according to the size of its input. So on average, random switching off is the same as a penalty for big weights.

![Ridge](https://raw.githubusercontent.com/sridhar-3009/Research-Papers-Implementation/main/images/010-ridge.png)

The lines are the formula. The dots are a real training with 20,000 random masks. They differ by at most 0.002.

## What I found

| Claim | My result |
|---|---|
| Keeping 40 to 80% is a flat, safe area | yes (for me 20 to 80%) |
| Wider networks fix small keep rates | yes: 59% → 17% error at p = 0.1 |
| No help with very little data | **not the same**: I saw a small gain even with 20 images |
| About 50 samples match the quick rule | yes |
| Units become sparser | yes, but only a little |
| Linear case = ridge regression | yes, exactly |

**A mistake I made:** first I had no gradient clipping, and for small $p$ the training exploded. Dividing by $p = 0.05$ makes everything 20 times bigger. I almost thought this was "the dropout effect", but it was only my training.

## Practical advice from the paper

- hidden units: keep 50%, inputs: keep 80%
- use a bigger learning rate and high momentum, together with max-norm
- training takes 2 to 3 times longer

## Questions to check yourself

1. With $p = 0.8$ and output 4, what does inverted dropout send?
2. Why does the penalty $p(1-p)$ disappear for $p = 1$?
3. Why should the network be wider with dropout?
