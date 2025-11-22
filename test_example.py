#!/usr/bin/env python3
"""
Test script for the pybind11 example module.
Make sure to build the module first with: pip install .
"""

import example

def test_basic_functions():
    print("Testing basic functions:")
    print("-" * 40)

    # Test add function
    result = example.add(5, 3)
    print(f"add(5, 3) = {result}")

    # Test greet function
    greeting = example.greet("World")
    print(f'greet("World") = {greeting}')

    # Test range function
    numbers = example.range(5)
    print(f"range(5) = {numbers}")
    print()


def test_calculator():
    print("Testing Calculator class:")
    print("-" * 40)

    # Create calculator with default value
    calc1 = example.Calculator()
    print(f"Default calculator: {calc1}")
    print(f"Initial value: {calc1.get_value()}")

    # Perform operations
    calc1.add(10)
    print(f"After adding 10: {calc1.get_value()}")

    calc1.multiply(2)
    print(f"After multiplying by 2: {calc1.get_value()}")

    calc1.subtract(5)
    print(f"After subtracting 5: {calc1.get_value()}")

    calc1.divide(3)
    print(f"After dividing by 3: {calc1.get_value()}")

    # Create calculator with initial value
    calc2 = example.Calculator(100)
    print(f"\nCalculator with initial value 100: {calc2}")
    print(f"Value: {calc2.get_value()}")

    # Test reset
    calc1.reset()
    print(f"\nAfter reset: {calc1.get_value()}")

    # Test division by zero
    print("\nTesting division by zero:")
    try:
        calc1.divide(0)
    except RuntimeError as e:
        print(f"Caught exception: {e}")

    print()


if __name__ == "__main__":
    print("=" * 40)
    print("pybind11 Example Module Test")
    print("=" * 40)
    print()

    test_basic_functions()
    test_calculator()

    print("All tests completed!")