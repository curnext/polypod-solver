#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
#include <string>
#include <vector>

namespace py = pybind11;

// Simple function that adds two numbers
int add(int a, int b) {
    return a + b;
}

// Function that works with strings
std::string greet(const std::string& name) {
    return "Hello, " + name + "!";
}

// Function that returns a vector
std::vector<int> range(int n) {
    std::vector<int> result;
    for (int i = 0; i < n; ++i) {
        result.push_back(i);
    }
    return result;
}

// Example class
class Calculator {
public:
    Calculator(double initial_value = 0.0) : value_(initial_value) {}

    void add(double x) { value_ += x; }
    void subtract(double x) { value_ -= x; }
    void multiply(double x) { value_ *= x; }
    void divide(double x) {
        if (x == 0.0) {
            throw std::runtime_error("Division by zero!");
        }
        value_ /= x;
    }

    double get_value() const { return value_; }
    void reset() { value_ = 0.0; }

private:
    double value_;
};

// Python module definition
PYBIND11_MODULE(example, m) {
    m.doc() = "pybind11 example module"; // Module docstring

    // Bind simple functions
    m.def("add", &add, "Add two integers",
          py::arg("a"), py::arg("b"));

    m.def("greet", &greet, "Generate a greeting",
          py::arg("name"));

    m.def("range", &range, "Generate a range of integers",
          py::arg("n"));

    // Bind the Calculator class
    py::class_<Calculator>(m, "Calculator")
        .def(py::init<>())
        .def(py::init<double>(), py::arg("initial_value"))
        .def("add", &Calculator::add, "Add to the current value",
             py::arg("x"))
        .def("subtract", &Calculator::subtract, "Subtract from the current value",
             py::arg("x"))
        .def("multiply", &Calculator::multiply, "Multiply the current value",
             py::arg("x"))
        .def("divide", &Calculator::divide, "Divide the current value",
             py::arg("x"))
        .def("get_value", &Calculator::get_value, "Get the current value")
        .def("reset", &Calculator::reset, "Reset to zero")
        .def("__repr__", [](const Calculator &c) {
            return "<Calculator value=" + std::to_string(c.get_value()) + ">";
        });
}