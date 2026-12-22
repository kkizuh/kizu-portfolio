// Run from site/: node scripts/test_failover.js
"use strict";
const assert = require("node:assert/strict");
const { initial, toggle, advance, example } = require("../failover.js");
let s=initial();
assert.equal(s.time,0); assert.equal(s.success,0); assert.equal(s.last,null);
toggle(s,"A"); advance(s,1);
assert.deepEqual([s.route,s.success,s.zones.A.misses],["A",0,1]);
advance(s,1); assert.deepEqual([s.route,s.success,s.last.route],["B",0,"A"]);
advance(s,1); assert.deepEqual([s.route,s.success,s.last.ok],["B",1,true]);
toggle(s,"A"); advance(s,2); assert.equal(s.route,"B"); // no unnecessary failback
toggle(s,"A"); toggle(s,"B"); advance(s,2);
assert.equal(s.route,null); advance(s,1); assert.equal(s.last.route,null); assert.equal(s.last.ok,false);
toggle(s,"A"); advance(s,1); assert.equal(s.route,"A"); assert.equal(s.last.ok,false);
advance(s,1); assert.equal(s.last.ok,true);
s=example();assert.deepEqual([s.route,s.success,s.time],["B",6,8]);
assert.equal(100*s.success/s.time,75);
s=initial(); toggle(s,"B"); advance(s,1); toggle(s,"B");advance(s,1);
assert.equal(s.zones.B.misses,0); assert.equal(s.route,"A"); assert.equal(s.success,2);
for (let i=0;i<60;i++) toggle(s,"B"); assert.equal(s.events.length,12);
console.log("PASS: failover threshold, request/probe ordering, sticky active, double outage, no-route recovery, transient misses, history cap and example 6/8.");
