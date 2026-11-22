// src/repositories/queries.js
function addRowLockOnFlight(flightId) {
    return `SELECT * FROM Flights WHERE id = ${flightId} FOR UPDATE`;
}

module.exports = { addRowLockOnFlight };