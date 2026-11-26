// Minimum cost maximum flow on a small graph (successive shortest paths with a queue based
// Bellman-Ford). Capacities are integer cents, so every result is exact.

export class FlowGraph {
  constructor(n) {
    this.n = n;
    this.adj = Array.from({ length: n }, () => []);
    this.to = [];
    this.cap = [];
    this.cost = [];
    this.flow = [];
  }

  addEdge(u, v, cap, cost = 0) {
    const id = this.to.length;
    this.to.push(v, u);
    this.cap.push(cap, 0);
    this.cost.push(cost, -cost);
    this.flow.push(0, 0);
    this.adj[u].push(id);
    this.adj[v].push(id + 1);
    return id;
  }

  residual(e) {
    return this.cap[e] - this.flow[e];
  }

  run(s, t) {
    let total = 0;
    let totalCost = 0;
    for (;;) {
      const dist = new Array(this.n).fill(Infinity);
      const inQueue = new Array(this.n).fill(false);
      const via = new Array(this.n).fill(-1);
      dist[s] = 0;
      const queue = [s];
      inQueue[s] = true;
      while (queue.length) {
        const u = queue.shift();
        inQueue[u] = false;
        for (const e of this.adj[u]) {
          if (this.residual(e) <= 0) continue;
          const v = this.to[e];
          const d = dist[u] + this.cost[e];
          if (d < dist[v]) {
            dist[v] = d;
            via[v] = e;
            if (!inQueue[v]) {
              inQueue[v] = true;
              queue.push(v);
            }
          }
        }
      }
      if (dist[t] === Infinity) break;
      let push = Infinity;
      for (let v = t; v !== s; v = this.to[via[v] ^ 1]) push = Math.min(push, this.residual(via[v]));
      for (let v = t; v !== s; v = this.to[via[v] ^ 1]) {
        this.flow[via[v]] += push;
        this.flow[via[v] ^ 1] -= push;
      }
      total += push;
      totalCost += push * dist[t];
    }
    return { total, totalCost };
  }

  // Nodes that can still reach t through edges with spare capacity.
  canReach(t) {
    const seen = new Array(this.n).fill(false);
    seen[t] = true;
    const stack = [t];
    while (stack.length) {
      const v = stack.pop();
      for (const back of this.adj[v]) {
        const e = back ^ 1; // edge u -> v
        const u = this.to[back];
        if (!seen[u] && this.residual(e) > 0) {
          seen[u] = true;
          stack.push(u);
        }
      }
    }
    return seen;
  }
}
