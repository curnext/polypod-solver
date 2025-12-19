# pragma once
#include <vector>
#include <queue>

class PolyPodParameters {
public:
    const int S;
    const int b1;
    const int u1;
    const int b2;
    const int u2;
    PolyPodParameters(int S, int b1, int u1, int b2, int u2):
        S(S), b1(b1), u1(u1), b2(b2), u2(u2) {
        // check S u1 u2 are positive
        if (S <= 0 || u1 <= 0 || u2 <= 0) {
            throw std::invalid_argument("S, u1, and u2 must be positive integers.");
        }
        // check b1 b2 are non-negative
        if (b1 < 0 || b2 < 0) {
            throw std::invalid_argument("b1 and b2 must be non-negative integers.");
        }
    }
};


class PolyPod {
protected:
    const PolyPodParameters p;
    int T;
    std::vector<int> matrix; // Flattened matrix for memory efficiency

    // BFS state variables
    mutable bool _bfs_initialized = false;
    mutable std::queue<std::vector<int>> _bfs_queue;

    // DFS state variables
    mutable bool _dfs_initialized = false;
    mutable std::vector<int> _dfs_path;  // Current path being explored (sequence of t values)
    mutable std::vector<int> _dfs_next_m;  // Next m value to try at each depth
    mutable bool _dfs_prefer_max = true;  // Whether to prefer maximum or minimum m values

    inline int index(int t, int m_minus_1) const {
        return t*T - t*(t-1)/2 + m_minus_1;
    }

public:
    PolyPod(PolyPodParameters p, int T): p(p), T(T) {}
    inline int getT() const { return T; }

    virtual void setT(int T) = 0;

    std::vector<std::vector<int>> get_matrix() const {
        auto result = std::vector<std::vector<int>>(T);
        for (int t = 0; t < T; ++t) {
            result[t].resize(T-t);
            for (int m = 1; m <= T-t; ++m) {
                result[t][m-1] = matrix[index(t, m-1)];
            }
        }
        return result;
    }

    virtual std::vector<int> find_shortest_solution() const = 0;

    std::vector<int> bfs_next_solution() const {
        // Initialize BFS on first call
        if (!_bfs_initialized) {
            _bfs_queue = std::queue<std::vector<int>>();
            _bfs_queue.push({0}); // Start with state t=0, path is just [0]
            _bfs_initialized = true;
        }

        // BFS to find next solution
        while (!_bfs_queue.empty()) {
            std::vector<int> path = _bfs_queue.front();
            _bfs_queue.pop();

            int current_t = path.back();

            // If we reached T, we found a solution
            if (current_t == T) {
                // Convert path to solution (differences between consecutive states)
                std::vector<int> solution;
                for (size_t i = 1; i < path.size(); ++i) {
                    solution.push_back(path[i] - path[i-1]);
                }
                return solution;
            }

            // Try all possible migration sizes from largest to smallest
            // Only try m values where matrix allows it
            for (int m = T - current_t; m >= 1; --m) {
                if (matrix[index(current_t, m - 1)] == 1) {
                    int next_t = current_t + m;
                    std::vector<int> new_path = path;
                    new_path.push_back(next_t);
                    _bfs_queue.push(new_path);
                }
            }
        }

        // No more solutions
        return std::vector<int>();
    }

    void bfs_reset() const {
        _bfs_initialized = false;
        _bfs_queue = std::queue<std::vector<int>>();
    }

    /**
     * DFS-based solution iterator with greedy preference.
     * @param prefer_max If true, prefer maximum m values (default); if false, prefer minimum m values
     */
    std::vector<int> dfs_next_solution(bool prefer_max = true) const {
        // Initialize DFS on first call or if preference changed
        if (!_dfs_initialized || _dfs_prefer_max != prefer_max) {
            _dfs_initialized = true;
            _dfs_prefer_max = prefer_max;
            _dfs_path = {0};  // Start with t=0
            _dfs_next_m.clear();
            _dfs_next_m.push_back(prefer_max ? T : 1);  // Start with max or min m at depth 0
        }

        // DFS with backtracking
        while (!_dfs_path.empty()) {
            int depth = _dfs_path.size() - 1;
            int current_t = _dfs_path.back();

            // If we reached T, we found a solution
            if (current_t == T) {
                // Convert path to solution
                std::vector<int> solution;
                for (size_t i = 1; i < _dfs_path.size(); ++i) {
                    solution.push_back(_dfs_path[i] - _dfs_path[i-1]);
                }

                // Backtrack to find next solution
                _dfs_path.pop_back();
                if (!_dfs_path.empty()) {
                    // Move to next m at previous depth
                    int prev_depth = _dfs_path.size() - 1;
                    if (prefer_max) {
                        _dfs_next_m[prev_depth]--;
                    } else {
                        _dfs_next_m[prev_depth]++;
                    }
                }

                return solution;
            }

            // Ensure we have a next_m entry for this depth
            if (depth >= (int)_dfs_next_m.size()) {
                _dfs_next_m.push_back(prefer_max ? (T - current_t) : 1);
            }

            // Try to find next valid m value
            bool found = false;
            int m = _dfs_next_m[depth];
            int m_limit = T - current_t;

            if (prefer_max) {
                // Try from current m down to 1
                for (; m >= 1; --m) {
                    if (m <= m_limit && matrix[index(current_t, m - 1)] == 1) {
                        found = true;
                        break;
                    }
                }
            } else {
                // Try from current m up to m_limit
                for (; m <= m_limit; ++m) {
                    if (matrix[index(current_t, m - 1)] == 1) {
                        found = true;
                        break;
                    }
                }
            }

            if (found) {
                // Move forward with this m value
                int next_t = current_t + m;
                _dfs_path.push_back(next_t);
                _dfs_next_m[depth] = prefer_max ? (m - 1) : (m + 1);  // Next m to try when we backtrack
                // For the new depth, start with max or min m
                if ((int)_dfs_next_m.size() <= depth + 1) {
                    _dfs_next_m.push_back(prefer_max ? (T - next_t) : 1);
                } else {
                    _dfs_next_m[depth + 1] = prefer_max ? (T - next_t) : 1;
                }
            } else {
                // No valid m found, backtrack
                _dfs_path.pop_back();
                _dfs_next_m.pop_back();
                if (!_dfs_path.empty()) {
                    // Continue trying next m at previous depth
                    int prev_depth = _dfs_path.size() - 1;
                    if (prefer_max) {
                        _dfs_next_m[prev_depth]--;
                    } else {
                        _dfs_next_m[prev_depth]++;
                    }
                }
            }
        }

        // No more solutions
        return std::vector<int>();
    }

    void dfs_reset() const {
        _dfs_initialized = false;
        _dfs_path.clear();
        _dfs_next_m.clear();
    }

    /**
     * Finds the maximum T such that a solution exists, returning the solution.
     * Uses DFS with prefer_max=true to find solutions with larger migration steps.
     * This method modifies the object's T to the maximum found, or 0 if no solution exists.
     */
    std::vector<int> find_maximum_T_with_solution() {
        // Calculate upper bound for binary search
        int upper = p.S - p.b1;
        if (p.u1 > 0) {
            upper = std::min(upper / p.u1, (p.S - p.b2) / p.u2);
        } else {
            upper = (p.S - p.b2) / p.u2;
        }

        int lower = 1;  // T must be at least 1
        int max_T_with_solution = 0;
        std::vector<int> best_solution;

        while (lower <= upper) {
            int mid = lower + (upper - lower) / 2;

            // Try T = mid
            setT(mid);
            dfs_reset();
            std::vector<int> solution = dfs_next_solution(true);  // prefer_max=true for greedy largest steps

            if (!solution.empty()) {
                // Solution exists, try larger T
                max_T_with_solution = mid;
                best_solution = solution;
                lower = mid + 1;
            } else {
                // No solution, try smaller T
                upper = mid - 1;
            }
        }

        // Set T to the maximum found or 0 if none found
        setT(max_T_with_solution);

        return best_solution;
    }

    // Find maximum T that has a solution with at most max_steps steps
    // Uses BFS to find shortest solution and binary search to optimize
    std::vector<int> find_maximum_T_with_solution_length(int max_steps) {
        if (max_steps <= 0) {
            setT(0);
            return {};
        }

        int original_T = T;
        int lower = 1;
        int upper = original_T;
        int max_T_with_solution = 0;
        std::vector<int> best_solution;

        while (lower <= upper) {
            int mid = lower + (upper - lower) / 2;
            setT(mid);

            // Use BFS to find shortest solution
            bfs_reset();
            std::vector<int> solution = bfs_next_solution();

            if (!solution.empty() && (int)solution.size() <= max_steps) {
                // Solution exists with acceptable length, try larger T
                max_T_with_solution = mid;
                best_solution = solution;
                lower = mid + 1;
            } else {
                // No solution or too long, try smaller T
                upper = mid - 1;
            }
        }

        // Set T to the maximum found or 0 if none found
        setT(max_T_with_solution);

        return best_solution;
    }


};


class InPlacePolyPod: public PolyPod{
    std::vector<int> max_m_arr; // Keep for efficient greedy algorithm
public:

    InPlacePolyPod(PolyPodParameters p, int T): PolyPod(p, T) {
        setT(T);
    }

    void setT(int T) override {
        this->T = T;
        max_m_arr.resize(T);
        matrix.resize((T * (T + 1)) / 2);

        for (int t = 0; t < T; ++t) {
            max_m_arr[t] = ((p.u1 - p.u2) * t + (p.S - (p.b1 + p.u1 * T + p.b2))) / p.u2;

            // Populate matrix based on max_m_arr
            for (int m = 1; m <= T - t; ++m) {
                matrix[index(t, m - 1)] = (m <= max_m_arr[t]) ? 1 : 0;
            }
        }
    }

    std::vector<int> find_shortest_solution() const override {
        std::vector<int> solution;
        int t = 0;
        while (t < T) {
            int max_m = max_m_arr[t];
            if (max_m <= 0) {
                return std::vector<int>();
            }
            int m = std::min(max_m, T - t);
            solution.push_back(m);
            t += m;
        }
        return solution;
    }
};


class RecreatePolyPod : public PolyPod {
public:
    RecreatePolyPod(PolyPodParameters p, int T): PolyPod(p, T) {
        setT(T);
    }

    void setT(int T) override {
        this->T = T;
        matrix.resize((T * (T + 1)) / 2);
        // reset
        for (int i = 0; i < (T*(T+1)/2); ++i) {
            matrix[i] = 1;
        }
        // t = 0
        for (int m = 1; m <= T; ++m) {
            matrix[index(0, m-1)] *= (p.u2*m <= (p.S - (p.b1 + p.u1*T + p.b2)));
        }
        for (int m = 1; m < T; ++m) {
            matrix[index(0, m-1)] *= ((p.u2 - p.u1) * m <= p.S - (2*p.b1 + 2*p.u1*T + p.b2));
        }
        // t > 0
        for (int t = 1; t < T; ++t) {
            for (int m = 1; m <= T - t; ++m) {
                matrix[index(t, m-1)] *= (p.u2*m <= ((p.u1 - 2*p.u2)*t + (p.S-(p.b1 + p.u1*T -2*p.b2))));
            }
            for (int m = 1; m < T - t; ++m) {
                matrix[index(t, m-1)] *= ((p.u2 - p.u1)*m <= (2*p.u1 - p.u2)*t + p.S - (2*p.b1 + p.b2 + 2*p.u1*T));
            }
        }

    }

    std::vector<int> find_shortest_solution() const override {
        bfs_reset();  // Reset to start fresh
        return bfs_next_solution();  // First solution is shortest due to BFS
    }
};

/**
 * Factory function to create PolyPod instances based on mode.
 * @param p PolyPodParameters containing S, b1, u1, b2, u2
 * @param T Number of tenants
 * @param mode Either "inplace" or "recreate"
 * @return Pointer to created PolyPod instance (caller owns the memory)
 */
inline PolyPod* create_polypod(PolyPodParameters p, int T, const std::string& mode) {
    if (mode == "inplace") {
        return new InPlacePolyPod(p, T);
    } else if (mode == "recreate") {
        return new RecreatePolyPod(p, T);
    } else {
        throw std::invalid_argument("mode must be either 'inplace' or 'recreate'");
    }
}


