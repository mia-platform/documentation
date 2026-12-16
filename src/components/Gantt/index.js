import React from 'react';
import styles from './styles.module.css';

// Phases a version goes through, in order, with the label shown in the chart and in the legend.
const PHASES = {
    preview: 'Preview',
    active: 'Active Maintenance',
    maintenance: 'Maintenance',
};

// --- Helper Functions ---
const isPlannedDate = (dateString) => /^\d{4}-\d{2}$/.test(dateString || '');

const parseISODate = (dateString) => {
    if (!dateString) return null;
    const date = new Date((isPlannedDate(dateString) ? `${dateString}-15` : dateString) + 'T00:00:00');
    return isNaN(date.getTime()) ? null : date;
};

/**
 * Gets the English ordinal suffix for a day number (st, nd, rd, th).
 * @param {number} d The day of the month.
 * @returns {string} The ordinal suffix.
 */
const getOrdinalSuffix = (d) => {
    if (d > 3 && d < 21) return 'th';
    switch (d % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
};

/**
 * Formats a 'YYYY-MM-DD' string into 'Month Dayth, Year', and a 'YYYY-MM' string into 'Month Year (to be planned)'.
 * @param {string} dateString The date string to format.
 * @returns {string} The formatted date, or TBD when missing.
 */
const formatDate = (dateString) => {
    const date = parseISODate(dateString);
    if (!date) return 'TBD';
    if (isPlannedDate(dateString)) {
        return `${date.toLocaleString('en-US', {month: 'long'})} ${date.getFullYear()} (to be planned)`;
    }
    const day = date.getDate();
    const month = date.toLocaleString('en-US', {month: 'long'});
    return `${month} ${day}${getOrdinalSuffix(day)}, ${date.getFullYear()}`;
};

const getPhase = (task, phase) => (task.phases || []).find((p) => p.phase === phase);

/**
 * Returns the phase the version is in at the given date:
 * one of the PHASES keys, 'passed' (out of maintenance) or 'future'.
 */
const getCurrentPhase = (task, currentDate) => {
    const phases = task.phases || [];
    for (const p of phases) {
        const start = parseISODate(p.start);
        const end = parseISODate(p.end);
        if (start && start <= currentDate && (!end || currentDate < end)) return p.phase;
    }
    const firstStart = parseISODate(phases[0]?.start);
    if (firstStart && currentDate < firstStart) return 'future';
    return 'passed';
};

const renderTaskName = (name = '') => {
    const normalized = String(name).replace(/\\n/g, '\n');
    return normalized.split('\n').map((line, index) => (
        <React.Fragment key={`${line}-${index}`}>
            {index > 0 ? <br /> : null}
            {line}
        </React.Fragment>
    ));
};

const MONTH_INDEX = {Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11};

// First day after the last month of the timeline.
const getTimelineEnd = (config) => {
    const last = config.timeline[config.timeline.length - 1];
    return new Date(last.year, MONTH_INDEX[last.months[last.months.length - 1]] + 1, 1);
};

const goesBeyondChart = (phase, timelineEnd) => {
    const end = parseISODate(phase.end);
    return !end || end >= timelineEnd;
};

const hasOpenEnd = (config) => {
    if (!config.timeline) return false;
    const timelineEnd = getTimelineEnd(config);
    return config.tasks.some((t) => (t.phases || []).some((p) => goesBeyondChart(p, timelineEnd)));
};

const renderLegend = (showOpenEnd) => (
    <div aria-label="Maintenance phases legend" className={styles.legend}>
        {Object.entries(PHASES).map(([key, label]) => (
            <span className={styles.legendItem} key={key}>
                <span className={`${styles.legendSwatch} ${styles[`${key}Legend`]}`} />
                {label}
            </span>
        ))}
        <span className={styles.legendItem}>
            <span className={`${styles.legendSwatch} ${styles.passedLegend}`} />
            {`Passed`}
        </span>
        {showOpenEnd ? (
            <span className={styles.legendItem}>
                <span className={`${styles.legendSwatch} ${styles.openEndLegend}`} />
                {`Continues beyond the chart`}
            </span>
        ) : null}
    </div>
);

// --- Table ---
const renderTable = (config, currentDate) => (
    <div className={styles.ganttContainer}>
        <table className={styles.statusTable}>
            <thead>
            <tr>
                <th>{`Version`}</th>
                <th>{`Type`}</th>
                <th>{`Current phase`}</th>
                <th>{`Preview release`}</th>
                <th>{`GA`}</th>
                <th>{`End of Active Maintenance`}</th>
                <th>{`End of Maintenance`}</th>
            </tr>
            </thead>
            <tbody>
            {config.tasks.map((task) => {
                const current = getCurrentPhase(task, currentDate);
                const lastPhase = (task.phases || [])[task.phases.length - 1];
                return (
                    <tr className={styles[`${current}Row`]} key={task.name}>
                        <td>{renderTaskName(task.name)}</td>
                        <td>{task.type || ''}</td>
                        <td>{PHASES[current] || (current === 'passed' ? 'Out of maintenance' : 'Planned')}</td>
                        <td>{'preview' in task ? formatDate(task.preview) : 'N/A'}</td>
                        <td>{'ga' in task ? formatDate(task.ga) : 'N/A'}</td>
                        <td>{getPhase(task, 'active') ? formatDate(getPhase(task, 'active').end) : 'N/A'}</td>
                        <td>{lastPhase?.phase === 'maintenance' ? formatDate(lastPhase.end) : 'TBD'}</td>
                    </tr>
                );
            })}
            </tbody>
        </table>
        {renderLegend(false)}
    </div>
);

// --- Chart ---

/**
 * Position of a date on the timeline, in months from its start (fractional: a month column has the same
 * width whatever its number of days). Dates outside the timeline are clamped to its edges.
 */
const toTimelinePosition = (date, months) => {
    const total = months.length;
    if (!date) return total;
    const key = date.getFullYear() * 12 + date.getMonth();
    const first = months[0].year * 12 + months[0].month;
    const index = key - first;
    if (index < 0) return 0;
    if (index >= total) return total;
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    return index + (date.getDate() - 1) / daysInMonth;
};

const renderChart = (config, currentDate) => {
    const months = config.timeline.flatMap((q) => q.months.map((m) => ({year: q.year, month: MONTH_INDEX[m], label: m})));
    const total = months.length;
    const todayPosition = toTimelinePosition(currentDate, months);
    const showToday = todayPosition > 0 && todayPosition < total;
    const timelineEnd = getTimelineEnd(config);

    return (
        <div className={styles.ganttContainer}>
            <table className={styles.ganttTable}>
                <thead>
                <tr>
                    <th className={styles.versionHeader} rowSpan={2}>{`Version`}</th>
                    {config.timeline.map((q, index) => (
                        <th className={styles.quarterHeader} colSpan={q.months.length} key={index}>
                            {`${q.quarter} - ${q.year}`}
                        </th>
                    ))}
                </tr>
                <tr>
                    {months.map((m, index) => (
                        <th className={styles.monthHeader} key={index}>{m.label}</th>
                    ))}
                </tr>
                </thead>
                <tbody>
                {config.tasks.map((task) => (
                    <tr key={task.name}>
                        <td className={styles.taskLabel}>{renderTaskName(task.name)}</td>
                        <td className={styles.barCell} colSpan={total}>
                            <div className={styles.barContainer}>
                                {showToday ? (
                                    <div className={styles.today} style={{left: `${(todayPosition / total) * 100}%`}} />
                                ) : null}
                                {(task.phases || []).map((p) => {
                                    const startDate = parseISODate(p.start);
                                    const endDate = parseISODate(p.end);
                                    const start = toTimelinePosition(startDate, months);
                                    const end = toTimelinePosition(endDate, months);
                                    if (!startDate || end <= start) return null;
                                    const passed = endDate && endDate < currentDate;
                                    const classes = [styles.bar, styles[passed ? 'passed' : p.phase]];
                                    if (goesBeyondChart(p, timelineEnd)) classes.push(styles.openEnd);
                                    const title = `${task.name.replace(/\n/g, ' ')}: ${PHASES[p.phase]}, ${formatDate(p.start)} - ${formatDate(p.end)}`;
                                    return (
                                        <div
                                            className={classes.join(' ')}
                                            key={p.phase}
                                            style={{left: `${(start / total) * 100}%`, width: `${((end - start) / total) * 100}%`}}
                                            title={title}
                                        >
                                            <span className={styles.barLabel}>{PHASES[p.phase]}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
            {renderLegend(hasOpenEnd(config))}
            {showToday ? <div className={styles.todayNote}>{`The dashed line marks today.`}</div> : null}
        </div>
    );
};

// --- Main Component ---
export default function GanttChart({config, renderAs = 'chart'}) {
    if (!config || !config.tasks || (renderAs === 'chart' && !config.timeline)) {
        return <pre><code>{`Error: The 'config' prop is missing or invalid.`}</code></pre>;
    }

    const currentDate = new Date();
    return renderAs === 'table' ? renderTable(config, currentDate) : renderChart(config, currentDate);
}
