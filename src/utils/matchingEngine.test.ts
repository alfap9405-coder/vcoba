import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANVAS_HEIGHT,
  CANVAS_STAGE_PRESETS,
  CANVAS_WIDTH,
  NETWORK_EDGES,
  NETWORK_NODES,
} from '../data/marketNetworkData';
import {
  buildSimulationPacket,
  clampZoom,
  computeSpreadAndMid,
  createInitialClobState,
  MIN_ZOOM,
  submitOrderToClob,
  transformPanDelta,
} from './matchingEngine';

test('CLOB FIFO price-time matching fills best price first and leaves resting limit remainder', () => {
  const initial = createInitialClobState();
  const res = submitOrderToClob(initial, {
    senderId: 'inst_hedge_fund',
    senderName: 'Hedge Funds',
    side: 'BUY',
    orderType: 'LIMIT',
    price: 2650.2,
    quantity: 15,
    timestamp: 1764960010000,
  });

  assert.equal(res.filledQuantity, 10);
  assert.equal(res.newTrades.length, 1);
  assert.equal(res.newTrades[0].price, 2650.2);
  assert.ok(res.restingOrder);
  assert.equal(res.restingOrder.remainingQty, 5);
  assert.equal(res.restingOrder.price, 2650.2);

  const metrics = computeSpreadAndMid(res.nextState.bids, res.nextState.asks);
  assert.equal(metrics.bestBid, 2650.2);
  assert.equal(metrics.bestAsk, 2650.4);
  assert.equal(metrics.spread, 0.2);
});

test('clampZoom and transformPanDelta behave reliably across overview and tilted mobile view', () => {
  assert.equal(clampZoom(0.05), MIN_ZOOM);
  assert.equal(clampZoom(5), 2.2);
  assert.equal(clampZoom(Number.NaN), 1);

  assert.deepEqual(transformPanDelta(30, -12, false), { x: 30, y: -12 });
  assert.deepEqual(transformPanDelta(30, -12, true), { x: -12, y: -30 });
});

test('expanded 4-directional topology has 100 non-overlapping nodes inside canvas bounds', () => {
  assert.equal(NETWORK_NODES.length, 100);
  assert.ok(NETWORK_EDGES.length >= 180);
  assert.ok(CANVAS_STAGE_PRESETS.length >= 7);

  const byId = new Map(NETWORK_NODES.map((n) => [n.id, n]));
  assert.equal(byId.size, NETWORK_NODES.length);

  for (const node of NETWORK_NODES) {
    assert.ok(node.x >= 0 && node.y >= 0, `${node.id} negative coordinates`);
    assert.ok(
      node.x + node.width <= CANVAS_WIDTH && node.y + node.height <= CANVAS_HEIGHT,
      `${node.id} exceeds canvas bounds`
    );
  }

  for (let i = 0; i < NETWORK_NODES.length; i++) {
    const a = NETWORK_NODES[i];
    for (let j = i + 1; j < NETWORK_NODES.length; j++) {
      const b = NETWORK_NODES[j];
      const minGap = 8;
      const xOverlap = a.x < b.x + b.width + minGap && a.x + a.width + minGap > b.x;
      const yOverlap = a.y < b.y + b.height + minGap && a.y + a.height + minGap > b.y;
      assert.equal(
        xOverlap && yOverlap,
        false,
        `Nodes overlap or lack clearance: ${a.id} and ${b.id}`
      );
    }
  }
});

test('every network edge is strictly orthogonal, anchored cleanly, perpendicular at ports, and collision-free', () => {
  const byId = new Map(NETWORK_NODES.map((n) => [n.id, n]));
  const seenEdgeIds = new Set<string>();

  const getPortSide = (p: { x: number; y: number }, n: (typeof NETWORK_NODES)[number]) => {
    const tol = 2;
    if (Math.abs(p.x - n.x) <= tol && p.y >= n.y - tol && p.y <= n.y + n.height + tol) return 'L';
    if (Math.abs(p.x - (n.x + n.width)) <= tol && p.y >= n.y - tol && p.y <= n.y + n.height + tol) return 'R';
    if (Math.abs(p.y - n.y) <= tol && p.x >= n.x - tol && p.x <= n.x + n.width + tol) return 'T';
    if (Math.abs(p.y - (n.y + n.height)) <= tol && p.x >= n.x - tol && p.x <= n.x + n.width + tol) return 'B';
    return null;
  };

  for (const edge of NETWORK_EDGES) {
    assert.equal(seenEdgeIds.has(edge.id), false, `Duplicate edge ID ${edge.id}`);
    seenEdgeIds.add(edge.id);

    const fromNode = byId.get(edge.from);
    const toNode = byId.get(edge.to);
    assert.ok(fromNode, `Missing from node ${edge.from} on ${edge.id}`);
    assert.ok(toNode, `Missing to node ${edge.to} on ${edge.id}`);
    assert.ok(edge.waypoints.length >= 2, `Too few waypoints on ${edge.id}`);

    const p0 = edge.waypoints[0];
    const p1 = edge.waypoints[1];
    const pPrev = edge.waypoints[edge.waypoints.length - 2];
    const pN = edge.waypoints[edge.waypoints.length - 1];

    const startSide = getPortSide(p0, fromNode);
    const endSide = getPortSide(pN, toNode);
    assert.ok(startSide, `Edge ${edge.id} start not attached to ${edge.from}`);
    assert.ok(endSide, `Edge ${edge.id} end not attached to ${edge.to}`);

    if (startSide === 'L' || startSide === 'R') {
      assert.ok(Math.abs(p1.x - p0.x) >= 2 && p1.y === p0.y, `Edge ${edge.id} hugs start port ${startSide}`);
    } else {
      assert.ok(Math.abs(p1.y - p0.y) >= 2 && p1.x === p0.x, `Edge ${edge.id} hugs start port ${startSide}`);
    }
    if (endSide === 'L' || endSide === 'R') {
      assert.ok(Math.abs(pPrev.x - pN.x) >= 2 && pPrev.y === pN.y, `Edge ${edge.id} hugs end port ${endSide}`);
    } else {
      assert.ok(Math.abs(pPrev.y - pN.y) >= 2 && pPrev.x === pN.x, `Edge ${edge.id} hugs end port ${endSide}`);
    }

    for (let k = 1; k < edge.waypoints.length; k++) {
      const a = edge.waypoints[k - 1];
      const b = edge.waypoints[k];
      assert.ok(a.x !== b.x || a.y !== b.y, `Zero-length segment on ${edge.id} at ${k - 1}`);
      assert.ok(
        a.x === b.x || a.y === b.y,
        `Non-orthogonal segment on ${edge.id}: (${a.x},${a.y}) -> (${b.x},${b.y})`
      );

      const minX = Math.min(a.x, b.x);
      const maxX = Math.max(a.x, b.x);
      const minY = Math.min(a.y, b.y);
      const maxY = Math.max(a.y, b.y);
      for (const n of NETWORK_NODES) {
        if (n.id === edge.from || n.id === edge.to) continue;
        const hitsInterior =
          maxX > n.x + 1 &&
          minX < n.x + n.width - 1 &&
          maxY > n.y + 1 &&
          minY < n.y + n.height - 1;
        assert.equal(
          hitsInterior,
          false,
          `Edge ${edge.id} segment ${k - 1} collides with intermediate node ${n.id}`
        );
      }
    }
  }
});

test('buildSimulationPacket yields connected, valid node and edge chains for all mechanisms and senders', () => {
  const edgeById = new Map(NETWORK_EDGES.map((e) => [e.id, e]));
  const nodeById = new Map(NETWORK_NODES.map((n) => [n.id, n]));

  const assertPacketConnected = (pkt: ReturnType<typeof buildSimulationPacket>, label: string) => {
    assert.equal(
      pkt.edgeIds.length,
      pkt.pathNodeIds.length - 1,
      `${label}: edgeIds (${pkt.edgeIds.length}) must equal pathNodeIds - 1 (${pkt.pathNodeIds.length - 1})`
    );
    for (let i = 0; i < pkt.edgeIds.length; i++) {
      const edge = edgeById.get(pkt.edgeIds[i]);
      assert.ok(edge, `${label}: missing edge ${pkt.edgeIds[i]}`);
      const fromId = pkt.pathNodeIds[i];
      const toId = pkt.pathNodeIds[i + 1];
      assert.ok(nodeById.has(fromId), `${label}: missing node ${fromId}`);
      assert.ok(nodeById.has(toId), `${label}: missing node ${toId}`);
      assert.equal(edge.from, fromId, `${label}: edge ${edge.id} from mismatch (${edge.from} !== ${fromId})`);
      assert.equal(edge.to, toId, `${label}: edge ${edge.id} to mismatch (${edge.to} !== ${toId})`);
    }
  };

  const bbookPkt = buildSimulationPacket({
    senderId: 'retail_trader',
    senderName: 'Ritel',
    mechanism: 'bilateral_bbook',
    side: 'BUY',
    orderType: 'MARKET',
    price: 2650.2,
    quantity: 1,
  });
  assertPacketConnected(bbookPkt, 'bilateral_bbook');
  assert.ok(bbookPkt.pathNodeIds.includes('trade_repository'));
  assert.ok(bbookPkt.pathNodeIds.includes('inst_financial_regulator'));

  const abookPkt = buildSimulationPacket({
    senderId: 'retail_trader',
    senderName: 'Ritel',
    mechanism: 'bilateral_abook',
    side: 'BUY',
    orderType: 'MARKET',
    price: 2650.2,
    quantity: 2,
  });
  assertPacketConnected(abookPkt, 'bilateral_abook');
  assert.ok(abookPkt.pathNodeIds.includes('liquidity_provider'));
  assert.ok(abookPkt.pathNodeIds.includes('fx_credit_hub'));
  assert.ok(abookPkt.pathNodeIds.includes('fx_settlement_inst'));
  assert.ok(abookPkt.pathNodeIds.includes('central_bank_rtgs'));
  assert.ok(edgeById.has('e_cb_fidesk'));
  assert.equal(edgeById.get('e_reg_broker_bilateral')?.from, 'inst_financial_regulator');
  assert.equal(edgeById.get('e_reg_broker_bilateral')?.to, 'broker_bilateral');
  assert.equal(edgeById.get('e_reg_broker_bilateral')?.style, 'dashed_orange');
  assert.equal(edgeById.get('e_reg_exchange_audit')?.from, 'inst_financial_regulator');
  assert.equal(edgeById.get('e_reg_exchange_audit')?.to, 'clob_core');
  assert.equal(edgeById.get('e_reg_exchange_audit')?.style, 'dashed_navy');

  const bbookKeys = nodeById.get('bbook_dealing_desk')?.realWorldExamples.map((e) => e.brandKey) ?? [];
  assert.deepEqual(bbookKeys, ['plus500', 'easymarkets']);
  const retailBrokerKeys = nodeById.get('broker_bilateral')?.realWorldExamples.map((e) => e.brandKey) ?? [];
  assert.deepEqual(retailBrokerKeys, ['dupoin', 'mifx', 'plus500', 'easymarkets']);

  const sendersToCheck = NETWORK_NODES.filter(
    (n) =>
      n.canSimulateOrder ||
      n.id === 'retail_trader' ||
      n.id === 'introducing_broker' ||
      n.id.startsWith('inst_') ||
      n.id.startsWith('fund_') ||
      n.id === 'hft_fpga_lab' ||
      n.id === 'etf_authorized_participant' ||
      n.id === 'export_import_hedger'
  );

  for (const sender of sendersToCheck) {
    const pkt = buildSimulationPacket({
      senderId: sender.id,
      senderName: sender.title,
      mechanism: 'multilateral_clob',
      side: 'BUY',
      orderType: 'LIMIT',
      price: 2650.2,
      quantity: 5,
    });
    assertPacketConnected(pkt, `multilateral:${sender.id}`);
  }
});
