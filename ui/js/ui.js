// ui.js - UI management for PolyPod demo

class PolyPodUI {
    constructor() {
        this.solver = null;
        this.currentTab = 'params';

        // Solution iterator state
        this.solutionsList = [];
        this.iteratorStrategy = 'bfs';

        // Selected cell state
        this.selectedCell = null; // { t, m }

        // Default parameter ranges
        this.ranges = {
            S: { min: 100, max: 5000, step: 50 },
            T: { min: 1, max: 50, step: 1 },
            b1: { min: 0, max: 100, step: 5 },
            u1: { min: 10, max: 200, step: 5 },
            b2: { min: 0, max: 100, step: 5 },
            u2: { min: 10, max: 200, step: 5 }
        };

        // Current values
        this.values = {
            S: 1750,
            T: 19,
            b1: 0,
            u1: 90,
            b2: 0,
            u2: 90,
            mode: 'recreate'
        };

        this.initializeEventListeners();
        this.switchTab('solver');
        this.updateMatrix();
        this.updateMaxStepsDisplay();
    }

    initializeEventListeners() {
        // Tab switching (left panel)
        document.querySelectorAll('.tab-button').forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Matrix tab switching (right panel)
        document.querySelectorAll('.matrix-tab-button').forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchMatrixTab(e.target.dataset.matrixTab);
            });
        });

        // Mode buttons
        document.querySelectorAll('.mode-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const mode = e.target.dataset.mode;
                this.values.mode = mode;

                // Update button states
                document.querySelectorAll('.mode-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.mode === mode);
                });

                this.updateMatrix();
                this.clearSolutionsList();
                this.resetMaxTResult();
            });
        });

        // Parameter sliders
        const sliders = ['S', 'b1', 'u1', 'b2', 'u2', 'T'];
        sliders.forEach(id => {
            const slider = document.getElementById(id);
            slider.value = this.values[id];
            const valueDisplay = document.getElementById(`${id}-value`);
            valueDisplay.textContent = this.values[id];

            slider.addEventListener('input', () => {
                const value = parseInt(slider.value);
                this.values[id] = value;
                valueDisplay.textContent = value;

                // Switch to visual tab if on about tab
                this.switchToVisualIfAbout();

                this.updateMatrix();
                this.clearSolutionsList();
                this.resetMaxTResult();
            });
        });


        // Max steps slider
        const maxStepsSlider = document.getElementById('max-steps');
        maxStepsSlider.max = 20;
        maxStepsSlider.min = 0;
        maxStepsSlider.value = 0;
        maxStepsSlider.addEventListener('input', () => {
            this.updateMaxStepsDisplay();
        });

        // Slider arrow buttons
        document.querySelectorAll('.slider-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sliderId = btn.dataset.slider;
                const action = btn.dataset.action;
                const slider = document.getElementById(sliderId);
                const step = parseInt(slider.step);
                const min = parseInt(slider.min);
                const max = parseInt(slider.max);
                let currentValue = parseInt(slider.value);

                if (action === 'inc') {
                    currentValue = Math.min(currentValue + step, max);
                } else {
                    currentValue = Math.max(currentValue - step, min);
                }

                slider.value = currentValue;

                if (sliderId === 'max-steps') {
                    this.updateMaxStepsDisplay();
                } else {
                    this.values[sliderId] = currentValue;
                    document.getElementById(`${sliderId}-value`).textContent = currentValue;

                    // Switch to visual tab if on about tab
                    this.switchToVisualIfAbout();

                    // Update max-steps slider max value when T changes
                    if (sliderId === 'T') {
                        const maxStepsSlider = document.getElementById('max-steps');
                        maxStepsSlider.max = currentValue;
                        if (parseInt(maxStepsSlider.value) > currentValue) {
                            maxStepsSlider.value = currentValue;
                        }
                        this.updateMaxStepsDisplay();
                    }

                    this.updateMatrix();
                    this.clearSolutionsList();
                    this.resetMaxTResult();
                }
            });
        });

        // Search strategy change handler
        document.getElementById('search-strategy').addEventListener('change', (e) => {
            this.iteratorStrategy = e.target.value;
            this.clearSolutionsList(); // Clear solutions when strategy changes
        });

        // Tab 2 buttons
        document.getElementById('btn-find-max-t').addEventListener('click', () => this.findMaxT());
        document.getElementById('btn-reset-iterator').addEventListener('click', () => this.resetIterator());
        document.getElementById('btn-next-solution').addEventListener('click', () => this.findNextSolution());

        // Tab 3 - Settings
        const settingsInputs = ['S-min', 'S-max', 'S-step', 'T-min', 'T-max', 'T-step',
                                'b1-min', 'b1-max', 'b1-step', 'u1-min', 'u1-max', 'u1-step',
                                'b2-min', 'b2-max', 'b2-step', 'u2-min', 'u2-max', 'u2-step'];

        settingsInputs.forEach(inputId => {
            document.getElementById(inputId).addEventListener('change', () => {
                this.updateRanges();
            });
        });

        document.getElementById('btn-apply-settings').addEventListener('click', () => {
            this.applySettings();
        });

        document.getElementById('btn-reset-settings').addEventListener('click', () => {
            this.resetSettings();
        });
    }

    switchTab(tabName) {
        this.currentTab = tabName;

        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(button => {
            button.classList.toggle('active', button.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `tab-${tabName}`);
        });
    }

    switchMatrixTab(tabName) {
        // Update matrix tab buttons
        document.querySelectorAll('.matrix-tab-button').forEach(button => {
            button.classList.toggle('active', button.dataset.matrixTab === tabName);
        });

        // Update matrix tab content
        document.querySelectorAll('.matrix-tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `matrix-tab-${tabName}`);
        });
    }

    switchToVisualIfAbout() {
        const aboutTab = document.getElementById('matrix-tab-about');
        if (aboutTab && aboutTab.classList.contains('active')) {
            this.switchMatrixTab('visual');
        }
    }

    resetMaxTResult() {
        document.getElementById('result-max-t').textContent = 'Click "Find Maximum T" to calculate';
    }

    updateMaxStepsDisplay() {
        const maxStepsSlider = document.getElementById('max-steps');
        const maxStepsValue = document.getElementById('max-steps-value');
        const value = parseInt(maxStepsSlider.value);

        if (value === 0) {
            maxStepsValue.textContent = `Any`;
        } else {
            maxStepsValue.textContent = value;
        }
    }

    getParams() {
        return new PolyPodParameters(
            this.values.S,
            this.values.b1,
            this.values.u1,
            this.values.b2,
            this.values.u2
        );
    }

    createSolver() {
        try {
            const params = this.getParams();
            this.solver = createPolyPod(params, this.values.T, this.values.mode);
            return true;
        } catch (e) {
            alert('Error: ' + e.message);
            return false;
        }
    }

    updateMatrix() {
        if (!this.createSolver()) return;

        const matrix = this.solver.getMatrix();
        const T = this.solver.getT();

        // Find max m with at least one 1
        let maxM = 0;
        for (let m = T - 1; m >= 0; m--) {
            let hasOne = false;
            for (let t = 0; t < T; t++) {
                if (t < matrix.length && m < matrix[t].length && matrix[t][m] === 1) {
                    hasOne = true;
                    break;
                }
            }
            if (hasOne) {
                maxM = m;
                break;
            }
        }

        // Build matrix string
        let output = '';

        // Top border
        output += '---+';
        for (let t = 0; t < T; t++) {
            output += '---+';
        }
        output += '\n';

        // Matrix rows (from top to bottom: maxM+1 down to 1)
        for (let m = maxM; m >= 0; m--) {
            output += (m + 1).toString().padStart(2, ' ') + ' |';
            for (let t = 0; t < T; t++) {
                if (t < matrix.length && m < matrix[t].length) {
                    const val = matrix[t][m] === 1 ? '*' : ' ';
                    output += ' ' + val + ' |';
                } else {
                    output += '   |';
                }
            }
            output += '\n';

            // Horizontal line
            output += '---+';
            for (let t = 0; t < T; t++) {
                output += '---+';
            }
            output += '\n';
        }

        // Column labels
        output += 'm/t|';
        for (let t = 0; t < T; t++) {
            output += t.toString().padStart(2, ' ') + ' |';
        }
        output += T.toString().padStart(2, ' ') + '=T';

        document.getElementById('matrix-display').textContent = output;

        // Update visual matrix
        this.updateVisualMatrix(matrix, T, maxM);
    }

    updateVisualMatrix(matrix, T, maxM) {
        const visualDisplay = document.getElementById('matrix-visual-display');
        visualDisplay.innerHTML = '';

        // Create rows from top to bottom (maxM+1 down to 1)
        for (let m = maxM; m >= 0; m--) {
            const row = document.createElement('div');
            row.className = 'matrix-visual-row';

            // Row label (m value) - add "m =" prefix for the first row
            const label = document.createElement('div');
            label.className = 'matrix-visual-label';

            // Mark current position m0 with border
            if (this.selectedCell !== null && m === this.selectedCell.m) {
                label.classList.add('current-position');
            }

            label.textContent = (m + 1).toString();
            row.appendChild(label);

            // Cells for each t value (only show lower triangle + diagonal)
            // For the last row (m=0), show one extra cell at t=T for the finish flag
            const maxT = (m === 0) ? T : T;
            for (let t = 0; t <= maxT; t++) {
                const cell = document.createElement('div');
                cell.className = 'matrix-visual-cell';

                // Special handling for the finish flag cell at (m=0, t=T)
                if (t === T && m === 0) {
                    cell.classList.add('hidden');
                    const marker = document.createElement('span');
                    marker.className = 'end-marker';
                    marker.classList.add('finish-flag');
                    marker.textContent = '🏁';
                    cell.appendChild(marker);
                    row.appendChild(cell);
                    continue;
                }

                // Only show cells where t + (m+1) <= T (lower triangle)
                if (t + (m + 1) > T) {
                    cell.classList.add('hidden');
                    row.appendChild(cell);
                    continue;
                }

                if (t < matrix.length && m < matrix[t].length && matrix[t][m] === 1) {
                    cell.classList.add('valid');
                } else if (t < T) {
                    cell.classList.add('invalid');
                } else {
                    cell.classList.add('hidden');
                }

                // Check if this cell is selected
                if (this.selectedCell && this.selectedCell.t === t && this.selectedCell.m === m) {
                    cell.classList.add('selected');
                }

                // Add click handler
                if (!cell.classList.contains('hidden')) {
                    cell.style.cursor = 'pointer';
                    cell.addEventListener('click', () => {
                        // Toggle selection
                        if (this.selectedCell && this.selectedCell.t === t && this.selectedCell.m === m) {
                            this.selectedCell = null;
                        } else {
                            this.selectedCell = { t, m };
                        }
                        this.updateVisualMatrix(matrix, T, maxM);
                    });
                }

                row.appendChild(cell);
            }

            visualDisplay.appendChild(row);
        }

        // Add column header row
        const headerRow = document.createElement('div');
        headerRow.className = 'matrix-visual-header';

        // Empty space for label column
        const emptyLabel = document.createElement('div');
        emptyLabel.className = 'matrix-visual-label';
        headerRow.appendChild(emptyLabel);

        // Determine which t value to highlight based on selected cell
        let highlightT = null;
        let isValidMove = false;
        if (this.selectedCell !== null) {
            const nextT = this.selectedCell.t + (this.selectedCell.m + 1);
            highlightT = nextT;
            // Check if the selected cell is valid
            const t = this.selectedCell.t;
            const m = this.selectedCell.m;
            isValidMove = (t < matrix.length && m < matrix[t].length && matrix[t][m] === 1);
        }

        // Column labels (t values)
        for (let t = 0; t <= T; t++) {
            const headerLabel = document.createElement('div');
            headerLabel.className = 'matrix-visual-header-label';

            // Highlight if this is the next step (t0 + m0)
            if (highlightT !== null && t === highlightT) {
                if (isValidMove) {
                    headerLabel.classList.add('highlighted-valid');
                } else {
                    headerLabel.classList.add('highlighted-invalid');
                }
            }

            // Mark current position t0 with border
            if (this.selectedCell !== null && t === this.selectedCell.t) {
                headerLabel.classList.add('current-position');
            }

            if (t === T) {
                headerLabel.textContent = `${t}=T`;
                headerLabel.style.fontWeight = 'bold';
            } else {
                headerLabel.textContent = t.toString();
            }
            headerRow.appendChild(headerLabel);
        }

        visualDisplay.appendChild(headerRow);

        // Add bottom label for status info
        const bottomLabel = document.createElement('div');
        bottomLabel.className = 'matrix-axis-label-bottom';
        bottomLabel.id = 'matrix-info-label';
        if (this.selectedCell) {
            const isValid = matrix[this.selectedCell.t] && matrix[this.selectedCell.t][this.selectedCell.m] === 1;
            bottomLabel.textContent = `When V2 has ${this.selectedCell.t} tenants, you can ${isValid ? '' : 'NOT'} migrate ${this.selectedCell.m + 1} more tenants in group from V1.`;
        } else {
            bottomLabel.textContent = 'Select a cell to see migration options.';
        }
        visualDisplay.appendChild(bottomLabel);
    }

    clearSolutionsList() {
        this.solutionsList = [];
        this.updateSolutionsDisplay();
    }

    updateSolutionsDisplay() {
        const count = this.solutionsList.length;

        // Update label with count
        const labelText = count === 0 ? 'Solutions (0 found)' :
                         count === 1 ? 'Solutions (1 found)' :
                         `Solutions (${count} found)`;
        document.getElementById('result-solutions-label').textContent = labelText;

        if (count === 0) {
            document.getElementById('result-solutions-list').textContent =
                'No solutions yet. Click "Find Next" to start.';
        } else {
            let output = '';
            // Display in reverse order (newest first)
            for (let idx = this.solutionsList.length - 1; idx >= 0; idx--) {
                const sol = this.solutionsList[idx];
                output += `${idx + 1}. [${sol.join(', ')}] (${sol.length} steps)\n`;
            }
            document.getElementById('result-solutions-list').textContent = output;
        }
    }

    findMaxT() {
        if (!this.createSolver()) return;

        // Switch to visual tab if on about tab
        this.switchToVisualIfAbout();

        // Read max steps from slider
        const maxStepsSlider = document.getElementById('max-steps');
        const maxSteps = parseInt(maxStepsSlider.value);

        let solution;
        if (maxSteps === 0 || maxSteps >= this.solver.getT()) {
            // Use unconstrained search when max steps is at max (Any)
            solution = this.solver.findMaximumTWithSolution();
        } else {
            // Use BFS with constraint
            solution = this.solver.findMaximumTWithSolutionLength(maxSteps);
        }

        const maxT = this.solver.getT();

        // Update T value and slider
        this.values.T = maxT;
        document.getElementById('T').value = maxT;
        document.getElementById('T-value').textContent = maxT;

        if (solution.length === 0) {
            const constraint = (maxSteps !== null && !isNaN(maxSteps) && maxSteps > 0) ? ` with ≤${maxSteps} steps` : '';
            document.getElementById('result-max-t').textContent = `No solution found${constraint}`;
            alert(`No solution found for any T value${constraint}`);
        } else {
            const constraint = (maxSteps !== null && !isNaN(maxSteps) && maxSteps > 0) ? ` (≤${maxSteps} steps)` : '';
            document.getElementById('result-max-t').textContent =
                `Maximum T: ${maxT}${constraint}, Solution: [${solution.join(', ')}] (${solution.length} steps)`;
        }

        this.updateMatrix();
        this.resetIterator();
    }

    resetIterator() {
        // Create fresh solver
        if (!this.createSolver()) return;

        // Reset the appropriate iterator based on strategy
        if (this.iteratorStrategy === 'bfs') {
            this.solver.bfsReset();
        } else {
            this.solver.dfsReset();
        }

        // Clear solutions list (without invalidating solver)
        this.solutionsList = [];
        this.updateSolutionsDisplay();
    }

    findNextSolution() {
        // If no solver exists, create one and reset iterator
        if (!this.solver) {
            this.resetIterator();
        }

        let solution;

        // Get next solution based on strategy
        if (this.iteratorStrategy === 'bfs') {
            solution = this.solver.bfsNextSolution();
        } else if (this.iteratorStrategy === 'dfs-max') {
            solution = this.solver.dfsNextSolution(true);
        } else { // dfs-min
            solution = this.solver.dfsNextSolution(false);
        }

        if (solution.length === 0) {
            // No more solutions - show message in the list
            if (this.solutionsList.length === 0) {
                document.getElementById('result-solutions-list').textContent =
                    'No solutions exist for these parameters.';
            } else {
                let output = '';
                // Display in reverse order (newest first)
                for (let idx = this.solutionsList.length - 1; idx >= 0; idx--) {
                    const sol = this.solutionsList[idx];
                    output += `${idx + 1}. [${sol.join(', ')}] (${sol.length} steps)\n`;
                }
                output = '--- End of solutions ---\n' + output;
                document.getElementById('result-solutions-list').textContent = output;
            }
            return;
        }

        // Append to solutions list
        this.solutionsList.push(solution);
        this.updateSolutionsDisplay();
    }

    updateRanges() {
        // Read settings from inputs
        const params = ['S', 'T', 'b1', 'u1', 'b2', 'u2'];
        params.forEach(param => {
            this.ranges[param].min = parseInt(document.getElementById(`${param}-min`).value);
            this.ranges[param].max = parseInt(document.getElementById(`${param}-max`).value);
            this.ranges[param].step = parseInt(document.getElementById(`${param}-step`).value);
        });
    }

    applySettings() {
        this.updateRanges();

        // Update sliders with new ranges
        const params = ['S', 'T', 'b1', 'u1', 'b2', 'u2'];
        params.forEach(param => {
            const slider = document.getElementById(param);
            slider.min = this.ranges[param].min;
            slider.max = this.ranges[param].max;
            slider.step = this.ranges[param].step;

            // Clamp current value to new range
            if (this.values[param] < this.ranges[param].min) {
                this.values[param] = this.ranges[param].min;
            } else if (this.values[param] > this.ranges[param].max) {
                this.values[param] = this.ranges[param].max;
            }

            slider.value = this.values[param];
            document.getElementById(`${param}-value`).textContent = this.values[param];
        });

        this.updateMatrix();
        alert('Settings applied successfully!');
    }

    resetSettings() {
        // Reset to default ranges
        this.ranges = {
            S: { min: 100, max: 5000, step: 50 },
            T: { min: 1, max: 50, step: 1 },
            b1: { min: 0, max: 100, step: 5 },
            u1: { min: 10, max: 200, step: 5 },
            b2: { min: 0, max: 100, step: 5 },
            u2: { min: 10, max: 200, step: 5 }
        };

        // Update settings inputs
        const params = ['S', 'T', 'b1', 'u1', 'b2', 'u2'];
        params.forEach(param => {
            document.getElementById(`${param}-min`).value = this.ranges[param].min;
            document.getElementById(`${param}-max`).value = this.ranges[param].max;
            document.getElementById(`${param}-step`).value = this.ranges[param].step;
        });

        this.applySettings();
    }
}

// Initialize UI when page loads
window.addEventListener('load', () => {
    window.polypodUI = new PolyPodUI();
});
