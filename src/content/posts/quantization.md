---
layout: post
title: "Quantization: How do we make large AI models smaller?"
subtitle: "Understanding how we can make large language models more efficient, more accessible and easier to deploy."
date: 2026-12-04
tags: [Programming, AI]
excerpt: "Understanding how we can make large language models more efficient, more accessible and easier to deploy."
toc: true
original_url: "https://siddhantshrivastav.substack.com/p/quantization-how-do-we-make-large"
---

## 01. Why am I studying quantization?

As I\'m continuing to dig into Generative AI and LLMs one concept that struck me was Quantization. We\'re constantly talking about how intelligent the AI models are becoming, but equally interesting is the engineering that goes into making them actually usable. With billions of parameters, how do we get these models to run on our laptops, our phones and all the other devices that have very limited computational power?\
**Does every AI application actually need powerful GPUs and expensive infrastructure?** This led me to look at quantization, a technique which reduces the memory footprint of a model without necessarily altering the architecture. These are my study notes on what quantization is, how it works and why it\'s important.

## 02. The problem with large language models

Large language models have become increasingly capable of performing tasks such as:

- Question answering
- Text generation
- Code generation
- Language translation
- Sentiment analysis

Behind those capabilities are billions of parameters which are the information the model has learned during training. Here are some examples:

- **Llama 3.1 405B** — 405 billion parameters
- **BLOOM** — 176 billion parameters
- **Llama 3.1 70B** — 70 billion parameters
- **Llama 3.1 8B** — 8 billion parameters
- **Mistral 7B** — 7 billion parameters

Each model parameter is a numerical value which takes up space in memory. For example if each parameter is stored as a 32-bit floating point number (FP32) that\'s 4 bytes of memory. For a model with 7 billion parameters:

```text
Memory = Number of parameters × Bytes per parameter
```

```text
7 billion × 4 bytes = 28 GB
```

That\'s around 28GB just to store the model weights (again, that\'s prior to any memory required for inference or training). Now imagine running such a model on a smartphone or a laptop with only 8GB of RAM. This is where quantization comes in.

## 03. What is quantization?

Quantization is a model optimization technique which reduces the precision with which the model weights are represented (and in some cases the activations too). Rather than represent each weight in 32 bits we could represent it in fewer bits (e.g. 8 or 4 bits).

The idea is to reduce the amount of information needed to represent each value, whilst still attempting to preserve the overall behaviour of the model.

> **Building intuition**\
> Imagine we have a number:\
> **0.783429**\
> Instead of storing the complete value, we approximate it as:\
> **0.78**\
> We\'ve lost a bit of precision, but the approximate value is still pretty close to the original value.

Quantization follows the same intuition, though actual quantization is about mapping values into a smaller set of numerical representations rather than just rounding off decimal places. A small loss of numerical precision across the model weights can result in massive memory savings. The interesting bit is that neural nets can quite happily tolerate some of that precision loss.

## 04. Understanding numerical precision

Before we go any further with quantization it\'s worth a little bit of time to understand some of the common data types that are used in ML.

- **FP32 (32-bit floating point)** — 32 bits, 4 bytes per value
- **FP16 (16-bit floating point)** — 16 bits, 2 bytes per value
- **BF16 (Brain Floating Point)** — 16 bits, 2 bytes per value
- **INT8 (8-bit integer)** — 8 bits, 1 byte per value
- **INT4 (4-bit integer)** — 4 bits, 0.5 bytes per value

FP for floating point and INT for integer. FP16 and BF16 both use 16 bits, just allocated differently in order to give a wider range and/or higher precision. Lower bit representations need less storage per parameter.

### What happens when we quantize a 7B model?

If we assume a model has **7 billion parameters**, the theoretical memory required to store its weights changes based on the numerical precision used:

- With **FP32**, the model weights require about **28 GB**
- With **FP16**, the model weights require about **14 GB**
- With **INT8**, the model weights require about **7 GB**
- With **INT4**, the model weights require about **3.5 GB**

Compared to FP32, this means:

- **FP16 reduces weight memory by 50%**
- **INT8 reduces weight memory by 75%**
- **INT4 reduces weight memory by 87.5%**

By going from 32 bit to 4 bit we can in theory reduce the amount of memory required to store the weights by a factor of eight.\
And the interesting thing? The model still has 7 billion parameters. **We haven\'t got rid of the parameters. We\'ve just changed how they\'re expressed.**\
*Note: Actual model sizes and runtime memory requirements can be higher due to quantization metadata, unquantized layers, activations, KV cache, and other overhead.*

## 05. How does quantization actually work?

At the most fundamental level, quantization maps high-precision numerical values to a smaller set of representable values.

Consider the following model weights:

```text
0.82, -0.41, 0.19, -0.73
```

Using a simplified quantization scheme with a scaling factor of 0.1, we divide each value by the scale and round it to the nearest integer.

### Step 1: Quantization

The mathematical representation is:

```text
q = round(w / s)
```

Where:

- `w = Original weight`
- `s = Scaling factor`
- `q = Quantised value`

Applying this formula to our model weights:

- `0.82 → round(0.82 / 0.1) →` **`8`**
- `-0.41 → round(-0.41 / 0.1) →` **`-4`**
- `0.19 → round(0.19 / 0.1) →` **`2`**
- `-0.73 → round(-0.73 / 0.1) →` **`-7`**

We have now represented our floating-point weights using integer values.

### Step 2: Dequantization

To reconstruct the approximate original weights, we multiply the quantised values by the scaling factor.

```text
ŵ = q × s
```

Where:

- `ŵ = Reconstructed weight`
- `q = Quantised value`
- `s = Scaling factor`

Applying this formula:

- `8 × 0.1 =` **`0.80`**
- `-4 × 0.1 =` **`-0.40`**
- `2 × 0.1 =` **`0.20`**
- `-7 × 0.1 =` **`-0.70`**

### Step 3: Understanding quantization error

Let’s compare the original and reconstructed weights:

- `0.82 → 0.80 (Absolute error: 0.02)`
- `-0.41 → -0.40 (Absolute error: 0.01)`
- `0.19 → 0.20 (Absolute error: 0.01)`
- `-0.73 → -0.70 (Absolute error: 0.03)`

Notice that the reconstructed weights are close to, but not exactly the same as, the original weights.

This difference is known as **quantization error**.

In practice, quantization also constrains the resulting integers to the range permitted by the chosen data type. For example, a signed INT8 representation can store integer values from -128 to 127.

The interesting part is that neural networks can often tolerate small numerical errors without a substantial decline in overall performance.

**The goal of quantization is not to eliminate numerical error entirely, but to minimise its impact on model performance while significantly reducing the model’s memory footprint.**

## 06. Why do we need quantization?

Now that we understand how quantization works, let’s look at why it matters when building and deploying AI applications.

### 1. Reduced memory consumption

Lower-precision weights occupy less memory, making it possible to run AI models on devices that might otherwise struggle to support them.

This opens up possibilities for running AI models on:

- Personal laptops
- Smartphones
- Embedded systems
- IoT and edge devices

### 2. Faster inference

Moving model weights between memory and processing units can be a significant bottleneck during inference.

Smaller weights mean less data needs to be transferred. On compatible hardware with optimised software, lower-precision operations can also improve inference speed and reduce latency.

However, **quantization does not automatically guarantee faster inference.** It depends on the hardware, quantization method, and software implementation.

### 3. Lower infrastructure costs

Models with smaller memory footprints can potentially run on less expensive hardware.

Instead of relying entirely on expensive, high-memory GPUs, developers may be able to use more affordable hardware to deploy and serve AI applications.

This can help reduce infrastructure and operational costs.

### 4. Increased accessibility

This is the benefit I find most interesting.

If we can reduce the hardware requirements of large language models, more developers, researchers, and individuals can experiment with them without relying heavily on cloud infrastructure.

Imagine running a personal AI assistant on your laptop or using an AI-powered application on your smartphone without an internet connection.

**Quantization is not just about making AI models smaller. It is also about making AI more accessible.**

## 07. Types of quantization

There are two principal approaches to quantization, based on when it is applied to the model:

- Post-Training Quantization (PTQ)
- Quantization-Aware Training (QAT)

### 1. Post-Training Quantization (PTQ)

Post-training quantization is applied after the model has already been trained.

The process can be visualised as:

**Pre-trained model → Quantization → Quantised model → Deployment**

Rather than retraining the entire model, we convert its existing weights to a lower-precision representation.

Some PTQ methods also use a small calibration dataset to determine how best to quantise the model while minimising the loss in accuracy.

**Advantages:**

- Relatively easy to implement.
- Does not require full model retraining.
- Suitable for optimising existing models.
- Lower optimisation costs.

**Limitations:**

- Potential loss of model accuracy.
- Aggressive quantization may degrade output quality.

PTQ is particularly useful when we have an existing model that we want to deploy on resource-constrained hardware, such as laptops, smartphones or edge devices.

### 2. Quantization-Aware Training (QAT)

Quantization-aware training introduces the effects of quantization during training or additional fine-tuning.

Instead of applying quantization only after training, we simulate its effects during the training process. This allows the model to adapt to the numerical errors introduced by lower-precision representations.

The process can be visualised as:

**Training with simulated quantization → Model adapts → Quantised model → Deployment**

**Advantages:**

- Can better preserve model accuracy.
- Allows the model to adapt to quantization errors.
- Useful when maintaining model quality is important.

**Limitations:**

- Requires training or additional fine-tuning.
- Higher computational requirements.
- More complex to implement.

### PTQ vs. QAT: Understanding the differences

- **When applied:** PTQ is applied after training, whereas QAT introduces the effects of quantization during training.
- **Additional training:** PTQ generally does not require additional training, whereas QAT does.
- **Optimisation cost:** PTQ is generally less computationally expensive than QAT.
- **Implementation:** PTQ is relatively simpler, while QAT requires a more complex training process.
- **Accuracy preservation:** PTQ’s accuracy depends on the quantization method and model, whereas QAT can often preserve accuracy better by allowing the model to adapt.

### My understanding

The simplest way I understand the difference between these two approaches is:

**PTQ:** Train the model first, then reduce its numerical precision.

**QAT:** Teach the model to account for reduced numerical precision during training.

PTQ is a sensible starting point when optimising an existing model, whereas QAT is worth considering when preserving model accuracy is a priority and additional training resources are available.

Ultimately, both approaches share the same goal: reducing the model’s memory and computational requirements while preserving as much of its original performance as possible.

## 08. Quantization techniques and tools

While exploring quantization, I came across several terms that are commonly used in the LLM ecosystem.

Although these terms are frequently discussed together, not all of them are quantization algorithms. Some are libraries, while others are file formats or optimization techniques.

### GGML

GGML is a tensor library designed for machine learning workloads.

It supports low-precision numerical representations and enables efficient inference across different hardware platforms, including CPUs.

This makes it particularly useful for running AI models locally without necessarily relying on powerful GPUs.

### GGUF

GGUF is a binary model file format commonly used in the local LLM ecosystem.

It can store:

- Model weights
- Quantization information
- Model architecture information
- Metadata required for inference

Tools like llama.cpp use GGUF models to enable local inference.

An important distinction is that **GGUF is a file format, not a quantization algorithm.**

### GPTQ

GPTQ is a post-training weight quantization method designed for large language models.

It aims to reduce the numerical precision of model weights while minimizing the error introduced during quantization.

It is commonly associated with 4-bit model quantization and allows large models to be deployed with reduced memory requirements.

### Bitsandbytes

Bitsandbytes is a library that provides low-precision operations and supports loading models in 8-bit and 4-bit representations.

One interesting format supported by bitsandbytes is NF4 (Normal Float 4-bit), which is designed for approximately normally distributed weights.

Bitsandbytes is also widely used for memory-efficient fine-tuning with QLoRA.

### A quick recap

- **GGML** — A tensor library for efficient machine learning operations.
- **GGUF** — A file format for storing models and their associated metadata.
- **GPTQ** — A post-training quantization algorithm.
- **Bitsandbytes** — A library for quantization and memory-efficient model optimization.

Understanding these distinctions helped me realize that the quantization ecosystem is not just about algorithms, but also about the tools, libraries, and formats that make model optimization practical.

## 09. Quantization and fine-tuning

Another interesting application of quantization is reducing the memory required to fine-tune large language models.

Traditionally, fine-tuning large models requires significant GPU memory. This becomes increasingly challenging as the number of model parameters grows.

An approach known as **QLoRA (Quantized Low-Rank Adaptation)** helps address this problem.

The basic idea is to:

1. Load the pre-trained model using 4-bit quantization.
2. Keep the original model weights frozen.
3. Introduce a small number of trainable parameters through LoRA adapters.
4. Train only those additional parameters.

This allows us to adapt large models to specific tasks while using significantly less memory than conventional full-parameter fine-tuning.

One important distinction is that QLoRA is not the same as Quantization-Aware Training (QAT).

In QLoRA, the quantized base model remains frozen while the additional adapters are trained.

This is another topic I would like to explore in more depth in a separate article.

## 10. Making AI available on more devices

Coming back to the question that started this exploration:

### Can we run large language models on everyday devices?

Quantization brings us closer to making that a reality.

By reducing the memory requirements of AI models, we open up possibilities for applications such as:

- Personal AI assistants running locally on laptops.
- Offline language translation on smartphones.
- AI-powered applications on edge devices.
- Local document processing without sending data to the cloud.
- Lower-cost deployment of AI applications.

This becomes particularly interesting when we think about privacy, accessibility, and reducing our dependency on cloud infrastructure.

However, reducing the model size does not solve every problem.

We still need to consider:

- Processing power
- Available memory
- Context length
- Battery consumption
- Hardware compatibility
- Accuracy requirements

Quantization is just one part of the larger engineering challenge of making AI efficient and accessible.

## 11. Why don’t we quantize every model to 4 bits?

This was one of the questions that naturally came to my mind.

If 4-bit models require significantly less memory, why don’t we always use them?

The answer is that quantization introduces trade-offs.

Reducing numerical precision too aggressively can negatively affect the model’s ability to generate accurate and reliable responses.

Different models and tasks may also respond differently to quantization. A quantized model might perform well on one task but show noticeable degradation on another.

Additionally, some hardware platforms are better optimized for certain numerical formats than others.

A smaller model does not necessarily mean a faster or better-performing model.

The aim isn’t necessarily to achieve the smallest possible model.

**The objective is to strike the right balance between model size, accuracy, inference speed, and computational cost.**

## 12. My key takeaways

Here is what I have understood from studying quantization so far:

- Large language models require significant memory because of their billions of parameters.
- Quantization reduces the numerical precision used to represent model parameters.
- Reducing precision does not necessarily reduce the number of parameters.
- A 4-bit representation theoretically requires one-eighth of the weight memory of FP32.
- PTQ and QAT are different approaches to balancing model efficiency and accuracy.
- Quantization can enable both local inference and memory-efficient fine-tuning.
- Smaller memory footprints do not automatically translate into faster inference or identical accuracy.
- Hardware and software optimization play an important role in determining the effectiveness of quantization.

What I find particularly interesting is that making AI better doesn’t necessarily mean making models bigger.

Sometimes, it’s about making existing models more efficient.

## 13. What’s next?

While I now have a foundational understanding of quantization, there are still a few things I would like to explore practically.

- How much accuracy do we actually lose when moving from FP16 to INT8 or INT4?
- How does quantization affect the number of tokens generated per second?
- Can I run the same model at different precision levels on my laptop?
- How does QLoRA enable fine-tuning with limited GPU memory?
- How do different quantization techniques compare in practice?

My next step would be to experiment with an open-weight language model, compare its quantized versions, measure their performance, and document the results.

Understanding the theory is one thing. Seeing how it behaves in practice is another.

## References and learning resources

- Educative — Quantization
- Hugging Face — [Quantization Documentation](https://huggingface.co/docs/transformers/main_classes/quantization)
- Hugging Face — [GGUF](https://huggingface.co/docs/hub/gguf)
- Hugging Face — [Quantization and Parameter-Efficient Fine-Tuning](https://huggingface.co/docs/peft/en/developer_guides/quantization)
- Meta — [Llama 3.1](https://ai.meta.com/blog/meta-llama-3-1)
