# Physics Improvements & Recommendations

Analysis of the current physics implementation with suggestions for enhancements.

---

## Current Strengths ✓

| Feature | Implementation | Quality |
|:--------|:---------------|:--------|
| Rope physics | Low-stiffness constraint | Excellent swaying feel |
| Toggle magnet | Edge detection pattern | Mobile-friendly |
| Block grabbing | Dynamic constraint creation | Reliable attachment |
| Settlement detection | Multi-condition check | Prevents false positives |

---

## Recommended Improvements

### 1. Visual Cable Segmentation

**Current:** Single straight line from anchor to magnet  
**Issue:** Doesn't reflect rope's curvature during swing

**Solution:** Multi-segment rope with interpolated path

```typescript
// Create 5 intermediate bodies connected by constraints
const segments = [];
for (let i = 0; i < 5; i++) {
    const segment = Matter.Bodies.circle(anchorX, anchorY + (i * 30), 3, {
        density: 0.0001
    });
    segments.push(segment);
}
// Connect segments with stiff constraints
```

**Benefit:** Realistic rope visualization during swinging

---

### 2. Cable Tension Visualization

**Concept:** Change cable color/thickness based on current tension

```typescript
// In Cable.tsx renderer
const tensionRatio = actualDistance / constraint.length;
const cableColor = tensionRatio > 1.1 ? "#ff0000" : "#00ecff";
const cableWidth = 4 + (tensionRatio - 1) * 10;
```

---

### 3. Block Rotation on Grab

**Current:** Block connects at center point  
**Enhancement:** Calculate attachment point based on contact position

```typescript
const contactPoint = {
    x: magnetBody.position.x - blockBody.position.x,
    y: (blockBody.bounds.max.y - blockBody.bounds.min.y) / 2
};
```

**Benefit:** More realistic dangling behavior

---

### 4. Multi-Block Stacking Bonus

**Concept:** Award bonus points for stacking blocks on top of each other

```typescript
// Detect block-on-block collision
for (const otherBlock of placedBlocks) {
    if (Matter.SAT.collides(blockBody, otherBlock.body).collided) {
        stackBonus += 10;
    }
}
```

---

### 5. Wind/Physics Effects

**Concept:** Add environmental forces for added challenge

```typescript
// Periodic wind gusts
const windForce = Math.sin(Date.now() / 1000) * 0.001;
Matter.Body.applyForce(magnetBody, magnetBody.position, { x: windForce, y: 0 });
```

---

## Performance Considerations

### Current Status: Good

| Aspect | Status | Notes |
|:-------|:-------|:------|
| Body count | Low | One magnet, floor, few blocks |
| Constraint updates | Minimal | Only cable + grab constraint |
| Collision pairs | Few | Not computationally expensive |

### Potential Issues at Scale

> [!CAUTION]
> If implementing segmented rope (5+ bodies), consider:
> - Limiting max blocks to 10-15
> - Using `Matter.Body.setStatic()` on settled blocks
> - Reducing collision detection iterations

---

## Implementation Priority

| Priority | Feature | Effort | Impact |
|:---------|:--------|:-------|:-------|
| **High** | Cable tension visualization | Low | Visual polish |
| **High** | Block rotation on grab | Medium | Realism |
| **Medium** | Segmented rope | High | Advanced visuals |
| **Low** | Wind effects | Low | Gameplay variety |
| **Low** | Multi-block grab | High | New mechanic |

---

**Prev:** [Tuning Guide](./physics-tuning.md) | **Start:** [Overview](./physics-overview.md)
