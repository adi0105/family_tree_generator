document.addEventListener("DOMContentLoaded", function () {
    fetch("/data")
        .then(response => response.json())
        .then(data => {
            console.log("Fetched Data:", data); 
            const width = 900, height = 520;

            // Clear any existing content
            d3.select("#treeContainer").selectAll("*").remove();

            const svg = d3.select("#treeContainer")
                .append("svg")
                .attr("width", width)
                .attr("height", height);

            if (!data || data.length === 0) {
                svg.append("text").attr("x",20).attr("y",30).text("No members yet. Add some above.");
                return;
            }

            // Build tree data
            const root = d3.stratify()
                .id(d => String(d.id))
                .parentId(d => d.parent == null ? null : String(d.parent))
                (data);

            const treeLayout = d3.tree().size([width - 220, height - 120]);
            treeLayout(root);

            // Draw links
            svg.append("g").selectAll("line")
                .data(root.links())
                .enter().append("line")
                .attr("x1", d => d.source.x + 100)
                .attr("y1", d => d.source.y + 40)
                .attr("x2", d => d.target.x + 100)
                .attr("y2", d => d.target.y + 40)
                .attr("stroke", "#999")
                .attr("stroke-width", 1.5);

            // Draw nodes
            const nodes = svg.append("g").selectAll("g.node")
                .data(root.descendants())
                .enter().append("g")
                .attr("class", "node")
                .attr("transform", d => `translate(${d.x + 100}, ${d.y + 40})`);

            nodes.append("circle")
                .attr("r", 20)
                .attr("fill", "#bfe9ff")
                .attr("data-id", d => d.data.id);

            nodes.append("text")
                .attr("dy", 4)
                .attr("x", -10)
                .text(d => d.data.name);

            // Build relationships summary in sidebar
            const summary = document.getElementById('summaryList');
            summary.innerHTML = '';

            // Map ids to members and children
            const membersById = {};
            data.forEach(m => { membersById[m.id] = Object.assign({}, m, { children: [] }); });
            data.forEach(m => { if (m.parent != null && membersById[m.parent]) membersById[m.parent].children.push(m.id); });

            // Helper to clear highlights
            function clearHighlights() {
                d3.selectAll('circle').classed('node-highlight', false).attr('stroke', null);
                document.querySelectorAll('.summary-item').forEach(el => el.classList.remove('highlighted-summary'));
            }

            // When clicking a node, also highlight summary
            nodes.on('click', function(event, d) {
                clearHighlights();
                d3.select(this).select('circle').classed('node-highlight', true).attr('stroke', '#ff8c00');
                const id = d.data.id;
                const item = document.querySelector(`#summary-item-${id}`);
                if (item) item.classList.add('highlighted-summary');
            });

            // Populate summary list
            Object.values(membersById).sort((a,b)=>a.id-b.id).forEach(m => {
                const el = document.createElement('div');
                el.className = 'summary-item';
                el.id = `summary-item-${m.id}`;

                const title = document.createElement('div');
                title.textContent = `${m.name} (ID: ${m.id})`;
                el.appendChild(title);

                const meta = document.createElement('div');
                meta.className = 'meta';
                const parentName = m.parent && membersById[m.parent] ? membersById[m.parent].name : '—';
                const childrenNames = m.children.map(cid => membersById[cid].name).join(', ') || '—';
                meta.textContent = `Parent: ${parentName} • Children: ${childrenNames}`;
                el.appendChild(meta);

                // Click summary to highlight node
                el.addEventListener('click', () => {
                    clearHighlights();
                    const node = d3.selectAll('g.node').filter(d => d.data.id === m.id);
                    node.select('circle').classed('node-highlight', true).attr('stroke', '#ff8c00');
                    el.classList.add('highlighted-summary');
                });

                summary.appendChild(el);
            });
        })
        .catch(error => console.error("Error loading family tree:", error));
});
