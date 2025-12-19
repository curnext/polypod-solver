#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
#include "polypodimpl.h"

namespace py = pybind11;

PYBIND11_MODULE(polypod, m) {
    m.doc() = "PolyPod solver module";

    // Parameters class
    py::class_<PolyPodParameters>(m, "PolyPodParameters")
        .def(py::init<int, int, int, int, int>(),
             py::arg("S"),
             py::arg("b1"), py::arg("u1"),
             py::arg("b2"), py::arg("u2"))
        .def_readonly("S", &PolyPodParameters::S)
        .def_readonly("b1", &PolyPodParameters::b1)
        .def_readonly("u1", &PolyPodParameters::u1)
        .def_readonly("b2", &PolyPodParameters::b2)
        .def_readonly("u2", &PolyPodParameters::u2);

    // Base class
    py::class_<PolyPod>(m, "PolyPod")
        .def("getT", &PolyPod::getT)
        .def("setT", &PolyPod::setT)
        .def("get_matrix", &PolyPod::get_matrix)
        .def("find_shortest_solution", &PolyPod::find_shortest_solution)
        .def("bfs_next_solution", &PolyPod::bfs_next_solution)
        .def("bfs_reset", &PolyPod::bfs_reset)
        .def("dfs_next_solution", &PolyPod::dfs_next_solution, py::arg("prefer_max") = true)
        .def("dfs_reset", &PolyPod::dfs_reset)
        .def("find_maximum_T_with_solution", &PolyPod::find_maximum_T_with_solution)
        .def("find_maximum_T_with_solution_length", &PolyPod::find_maximum_T_with_solution_length,
             py::arg("max_steps"),
             "Find maximum T that has a solution with at most max_steps steps");

    // Derived class - InPlacePolyPod
    py::class_<InPlacePolyPod, PolyPod>(m, "InPlacePolyPod")
        .def(py::init<PolyPodParameters, int>(),
             py::arg("params"), py::arg("T"));

    // Derived class - RecreatePolyPod
    py::class_<RecreatePolyPod, PolyPod>(m, "RecreatePolyPod")
        .def(py::init<PolyPodParameters, int>(),
             py::arg("params"), py::arg("T"));

    // Factory function
    m.def("create_polypod", &create_polypod,
          py::return_value_policy::take_ownership,
          py::arg("params"),
          py::arg("T"),
          py::arg("mode"),
          "Factory function to create PolyPod instances. Mode can be 'inplace' or 'recreate'.");
}
