const crudRepository = require('./crud-repository');
const { Op } = require('sequelize');
const db = require('../models');
const { addRowLockOnFlight } = require('../repositories/query');

const { Flights, Airplanes, Airports } = require('../models');

class FlightRepository extends crudRepository {
    constructor() {
        super(Flights);
    }

    async getAllFlights(filter) {
        const response = await Flights.findAll({
            where: filter,
            include: [{
                model: Airplanes,
                required: true,
                as: 'airplane details'
            },
            {
                model: Airports,
                required: true,
                as: 'departureAirport',
            },
            {
                model: Airports,
                required: true,
                as: 'arrivalAirport',
            },
            ],
        });
        return response;
    }
    async findConflictingFlight(airplaneId, departureTime, arrivalTime) {
        return await Flights.findOne({
            where: {
                airplaneId,
                departureTime: {
                    [Op.lt]: arrivalTime
                },
                arrivalTime: {
                    [Op.gt]: departureTime
                }
            }
        });
    }

    async updateFlightSeats(flightId, seats , dec = true){
        const transaction = await db.sequelize.transaction();
        try {
            await db.sequelize.query(addRowLockOnFlight(flightId), { transaction });
            const flight = await Flights.findByPk(flightId, { transaction });
            if (!flight) {
                await transaction.rollback();
                return null;
            }

            if (dec === true) {
                await flight.decrement('totalSeats', { by: seats, transaction });
            } else {
                await flight.increment('totalSeats', { by: seats, transaction });
            }

            await flight.reload({ transaction });
            await transaction.commit();
            return flight;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

}

module.exports = FlightRepository;