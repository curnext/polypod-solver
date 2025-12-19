// polypod.js - JavaScript implementation of PolyPod solver

class PolyPodParameters {
    constructor(S, b1, u1, b2, u2) {
        if (S <= 0 || u1 <= 0 || u2 <= 0) {
            throw new Error("S, u1, and u2 must be positive integers.");
        }
        if (b1 < 0 || b2 < 0) {
            throw new Error("b1 and b2 must be non-negative integers.");
        }
        this.S = S;
        this.b1 = b1;
        this.u1 = u1;
        this.b2 = b2;
        this.u2 = u2;
    }
}

class PolyPod {
    constructor(params, T) {
        this.p = params;
        this.T = T;
        this.matrix = [];

        // BFS state
        this._bfs_initialized = false;
        this._bfs_queue = [];

        // DFS state
        this._dfs_initialized = false;
        this._dfs_path = [];
        this._dfs_next_m = [];
        this._dfs_prefer_max = true;
    }

    index(t, m_minus_1) {
        return t * this.T - t * (t - 1) / 2 + m_minus_1;
    }

    getT() {
        return this.T;
    }

    setT(T) {
        throw new Error("setT must be implemented by subclass");
    }

    getMatrix() {
        const result = [];
        for (let t = 0; t < this.T; t++) {
            result[t] = [];
            for (let m = 1; m <= this.T - t; m++) {
                result[t][m - 1] = this.matrix[this.index(t, m - 1)];
            }
        }
        return result;
    }

    findShortestSolution() {
        throw new Error("findShortestSolution must be implemented by subclass");
    }

    bfsNextSolution() {
        // Initialize BFS on first call
        if (!this._bfs_initialized) {
            this._bfs_queue = [[0]]; // Start with state t=0
            this._bfs_initialized = true;
        }

        // BFS to find next solution
        while (this._bfs_queue.length > 0) {
            const path = this._bfs_queue.shift();
            const current_t = path[path.length - 1];

            // If we reached T, we found a solution
            if (current_t === this.T) {
                const solution = [];
                for (let i = 1; i < path.length; i++) {
                    solution.push(path[i] - path[i - 1]);
                }
                return solution;
            }

            // Try all possible migration sizes from largest to smallest
            for (let m = this.T - current_t; m >= 1; m--) {
                if (this.matrix[this.index(current_t, m - 1)] === 1) {
                    const next_t = current_t + m;
                    const new_path = [...path, next_t];
                    this._bfs_queue.push(new_path);
                }
            }
        }

        // No more solutions
        return [];
    }

    bfsReset() {
        this._bfs_initialized = false;
        this._bfs_queue = [];
    }

    dfsNextSolution(prefer_max = true) {
        // Initialize DFS on first call or if preference changed
        if (!this._dfs_initialized || this._dfs_prefer_max !== prefer_max) {
            this._dfs_initialized = true;
            this._dfs_prefer_max = prefer_max;
            this._dfs_path = [0];
            this._dfs_next_m = [prefer_max ? this.T : 1];
        }

        // DFS with backtracking
        while (this._dfs_path.length > 0) {
            const depth = this._dfs_path.length - 1;
            const current_t = this._dfs_path[depth];

            // If we reached T, we found a solution
            if (current_t === this.T) {
                const solution = [];
                for (let i = 1; i < this._dfs_path.length; i++) {
                    solution.push(this._dfs_path[i] - this._dfs_path[i - 1]);
                }

                // Backtrack to find next solution
                this._dfs_path.pop();
                if (this._dfs_path.length > 0) {
                    const prev_depth = this._dfs_path.length - 1;
                    if (prefer_max) {
                        this._dfs_next_m[prev_depth]--;
                    } else {
                        this._dfs_next_m[prev_depth]++;
                    }
                }

                return solution;
            }

            // Ensure we have a next_m entry for this depth
            if (depth >= this._dfs_next_m.length) {
                this._dfs_next_m.push(prefer_max ? (this.T - current_t) : 1);
            }

            // Try to find next valid m value
            let found = false;
            let m = this._dfs_next_m[depth];
            const m_limit = this.T - current_t;

            if (prefer_max) {
                // Try from current m down to 1
                for (; m >= 1; m--) {
                    if (m <= m_limit && this.matrix[this.index(current_t, m - 1)] === 1) {
                        found = true;
                        break;
                    }
                }
            } else {
                // Try from current m up to m_limit
                for (; m <= m_limit; m++) {
                    if (this.matrix[this.index(current_t, m - 1)] === 1) {
                        found = true;
                        break;
                    }
                }
            }

            if (found) {
                // Move forward with this m value
                const next_t = current_t + m;
                this._dfs_path.push(next_t);
                this._dfs_next_m[depth] = prefer_max ? (m - 1) : (m + 1);

                // For the new depth, start with max or min m
                if (this._dfs_next_m.length <= depth + 1) {
                    this._dfs_next_m.push(prefer_max ? (this.T - next_t) : 1);
                } else {
                    this._dfs_next_m[depth + 1] = prefer_max ? (this.T - next_t) : 1;
                }
            } else {
                // No valid m found, backtrack
                this._dfs_path.pop();
                this._dfs_next_m.pop();
                if (this._dfs_path.length > 0) {
                    const prev_depth = this._dfs_path.length - 1;
                    if (prefer_max) {
                        this._dfs_next_m[prev_depth]--;
                    } else {
                        this._dfs_next_m[prev_depth]++;
                    }
                }
            }
        }

        // No more solutions
        return [];
    }

    dfsReset() {
        this._dfs_initialized = false;
        this._dfs_path = [];
        this._dfs_next_m = [];
    }

    findMaximumTWithSolution() {
        // Calculate upper bound for binary search
        let upper = this.p.S - this.p.b1;
        if (this.p.u1 > 0) {
            upper = Math.min(Math.floor(upper / this.p.u1), Math.floor((this.p.S - this.p.b2) / this.p.u2));
        } else {
            upper = Math.floor((this.p.S - this.p.b2) / this.p.u2);
        }

        let lower = 1;
        let max_T_with_solution = 0;
        let best_solution = [];

        while (lower <= upper) {
            const mid = lower + Math.floor((upper - lower) / 2);

            // Try T = mid
            this.setT(mid);
            this.dfsReset();
            const solution = this.dfsNextSolution(true);

            if (solution.length > 0) {
                // Solution exists, try larger T
                max_T_with_solution = mid;
                best_solution = solution;
                lower = mid + 1;
            } else {
                // No solution, try smaller T
                upper = mid - 1;
            }
        }

        // Set T to the maximum found
        if (max_T_with_solution > 0) {
            this.setT(max_T_with_solution);
        }

        return best_solution;
    }

    findMaximumTWithSolutionLength(maxSteps) {
        if (maxSteps <= 0) {
            this.setT(0);
            return [];
        }

        // Calculate upper bound for binary search
        let upper = this.p.S - this.p.b1;
        if (this.p.u1 > 0) {
            upper = Math.min(Math.floor(upper / this.p.u1), Math.floor((this.p.S - this.p.b2) / this.p.u2));
        } else {
            upper = Math.floor((this.p.S - this.p.b2) / this.p.u2);
        }

        let lower = 1;
        let max_T_with_solution = 0;
        let best_solution = [];

        while (lower <= upper) {
            const mid = lower + Math.floor((upper - lower) / 2);

            // Try T = mid
            this.setT(mid);
            this.bfsReset();
            const solution = this.bfsNextSolution();

            if (solution.length > 0 && solution.length <= maxSteps) {
                // Solution exists with acceptable length, try larger T
                max_T_with_solution = mid;
                best_solution = solution;
                lower = mid + 1;
            } else {
                // No solution or too long, try smaller T
                upper = mid - 1;
            }
        }

        // Set T to the maximum found
        if (max_T_with_solution > 0) {
            this.setT(max_T_with_solution);
        }

        return best_solution;
    }
}

class InPlacePolyPod extends PolyPod {
    constructor(params, T) {
        super(params, T);
        this.max_m_arr = [];
        this.setT(T);
    }

    setT(T) {
        this.T = T;
        this.max_m_arr = new Array(T);
        this.matrix = new Array((T * (T + 1)) / 2);

        for (let t = 0; t < T; t++) {
            this.max_m_arr[t] = Math.floor(((this.p.u1 - this.p.u2) * t + (this.p.S - (this.p.b1 + this.p.u1 * T + this.p.b2))) / this.p.u2);

            // Populate matrix based on max_m_arr
            for (let m = 1; m <= T - t; m++) {
                this.matrix[this.index(t, m - 1)] = (m <= this.max_m_arr[t]) ? 1 : 0;
            }
        }
    }

    findShortestSolution() {
        const solution = [];
        let t = 0;
        while (t < this.T) {
            const max_m = this.max_m_arr[t];
            if (max_m <= 0) {
                return [];
            }
            const m = Math.min(max_m, this.T - t);
            solution.push(m);
            t += m;
        }
        return solution;
    }
}

class RecreatePolyPod extends PolyPod {
    constructor(params, T) {
        super(params, T);
        this.setT(T);
    }

    setT(T) {
        this.T = T;
        this.matrix = new Array((T * (T + 1)) / 2);

        // Reset all to 1
        for (let i = 0; i < (T * (T + 1)) / 2; i++) {
            this.matrix[i] = 1;
        }

        // t = 0
        for (let m = 1; m <= T; m++) {
            this.matrix[this.index(0, m - 1)] *= (this.p.u2 * m <= (this.p.S - (this.p.b1 + this.p.u1 * T + this.p.b2))) ? 1 : 0;
        }
        for (let m = 1; m < T; m++) {
            this.matrix[this.index(0, m - 1)] *= ((this.p.u2 - this.p.u1) * m <= this.p.S - (2 * this.p.b1 + 2 * this.p.u1 * T + this.p.b2)) ? 1 : 0;
        }

        // t > 0
        for (let t = 1; t < T; t++) {
            for (let m = 1; m <= T - t; m++) {
                this.matrix[this.index(t, m - 1)] *= (this.p.u2 * m <= ((this.p.u1 - 2 * this.p.u2) * t + (this.p.S - (this.p.b1 + this.p.u1 * T - 2 * this.p.b2)))) ? 1 : 0;
            }
            for (let m = 1; m < T - t; m++) {
                this.matrix[this.index(t, m - 1)] *= ((this.p.u2 - this.p.u1) * m <= (2 * this.p.u1 - this.p.u2) * t + this.p.S - (2 * this.p.b1 + this.p.b2 + 2 * this.p.u1 * T)) ? 1 : 0;
            }
        }
    }

    findShortestSolution() {
        this.bfsReset();
        return this.bfsNextSolution();
    }
}

function createPolyPod(params, T, mode) {
    if (mode === "inplace") {
        return new InPlacePolyPod(params, T);
    } else if (mode === "recreate") {
        return new RecreatePolyPod(params, T);
    } else {
        throw new Error("mode must be either 'inplace' or 'recreate'");
    }
}
