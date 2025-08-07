const data = [
  { region: 'North', category: 'A', value: 30 },
  { region: 'North', category: 'B', value: 20 },
  { region: 'South', category: 'A', value: 25 },
  { region: 'South', category: 'B', value: 25 },
];

const svg = d3.select('svg');
const width = +svg.attr('width');
const height = +svg.attr('height');
const margin = { top: 20, right: 10, bottom: 40, left: 60 };
const chartWidth = width - margin.left - margin.right;
const chartHeight = height - margin.top - margin.bottom;

const g = svg
  .append('g')
  .attr('transform', `translate(${margin.left},${margin.top})`);

// Group by region
const regionSums = d3.rollup(
  data,
  (v) => d3.sum(v, (d) => d.value),
  (d) => d.region
);

const totalSum = d3.sum(regionSums.values());
const regionWidths = Array.from(regionSums, ([region, sum]) => ({
  region,
  widthRatio: sum / totalSum,
}));

// Compute category heights within each region
const regionCategoryMap = d3.group(data, (d) => d.region);

const color = d3
  .scaleOrdinal()
  .domain(data.map((d) => d.category))
  .range(d3.schemeSet2);

let xStart = 0;
regionWidths.forEach((r) => {
  const regionData = regionCategoryMap.get(r.region);
  const regionSum = d3.sum(regionData, (d) => d.value);
  let yStart = 0;

  const barWidth = chartWidth * r.widthRatio;

  regionData.forEach((d) => {
    const heightRatio = d.value / regionSum;
    const barHeight = chartHeight * heightRatio;

    g.append('rect')
      .attr('x', xStart)
      .attr('y', yStart)
      .attr('width', barWidth)
      .attr('height', barHeight)
      .attr('fill', color(d.category));

    g.append('text')
      .attr('x', xStart + barWidth / 2)
      .attr('y', yStart + barHeight / 2)
      .attr('class', 'label')
      .attr('text-anchor', 'middle')
      .attr('alignment-baseline', 'middle')
      .text(`${d.category} (${d.value})`);

    yStart += barHeight;
  });

  // Region label
  g.append('text')
    .attr('x', xStart + barWidth / 2)
    .attr('y', chartHeight + 15)
    .attr('text-anchor', 'middle')
    .attr('class', 'label')
    .text(r.region);

  xStart += barWidth;
});
