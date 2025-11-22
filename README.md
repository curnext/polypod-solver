# pybind11 Demo

This is a simple demonstration of using pybind11 to create Python bindings for C++ code.

## Features

This demo includes:

- **Basic functions**: Simple C++ functions exposed to Python
  - `add(a, b)`: Adds two integers
  - `greet(name)`: Returns a greeting string
  - `range(n)`: Returns a list of integers from 0 to n-1

- **Class bindings**: A `Calculator` class with methods
  - Basic arithmetic operations (add, subtract, multiply, divide)
  - Value retrieval and reset
  - Exception handling for division by zero

## Prerequisites

- Python 3.6 or higher
- C++ compiler with C++11 support
  - macOS: Xcode Command Line Tools (`xcode-select --install`)
  - Linux: g++ or clang
  - Windows: Visual Studio or MinGW

## Installation

1. Install pybind11:
```bash
pip install pybind11
```

2. Build and install the module:
```bash
pip install .
```

Or for development (editable install):
```bash
pip install -e .
```

## Usage

After installation, you can import and use the module in Python:

```python
import example

# Use basic functions
result = example.add(5, 3)
print(result)  # Output: 8

greeting = example.greet("World")
print(greeting)  # Output: Hello, World!

numbers = example.range(5)
print(numbers)  # Output: [0, 1, 2, 3, 4]

# Use the Calculator class
calc = example.Calculator(10)
calc.add(5)
calc.multiply(2)
print(calc.get_value())  # Output: 30.0
```

## Testing

Run the test script to see all features in action:

```bash
python test_example.py
```

## Project Structure

```
.
├── example.cpp       # C++ source code with pybind11 bindings
├── setup.py          # Build configuration
├── test_example.py   # Python test script
└── README.md         # This file
```

## Learn More

- [pybind11 Documentation](https://pybind11.readthedocs.io/)
- [pybind11 GitHub](https://github.com/pybind/pybind11)

## Extending This Demo

You can extend this demo by:

1. Adding more complex C++ classes
2. Working with NumPy arrays using `pybind11/numpy.h`
3. Implementing operator overloading
4. Using inheritance and polymorphism
5. Adding proper Python type hints with stubs