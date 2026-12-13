const db = require('../../../models/index');
const Travel_model = db.travel_request;
const Advance_Travel_Booking = db.travel_advance_booking;

exports.getAllApprovedTravelRequests = async (req, res) => {
    try {
        const { financial_year_id, entity_id } = req.params;
        const baseQuery = `
            SELECT
                tr.id,
                fc.employee_id AS employee_id,
                tr.user_id AS user_id,
                tr.entity_id AS entity_id,
                tr.travel_request_number,
                tr.total_amount,
                fc.first_name AS first_name,
                fc.last_name AS last_name,
                tr.book_advance_status,
                tr.change_advance_status,
                tr.financial_year_id
            FROM ESS_TRAVEL_REQUEST AS tr
            LEFT JOIN HRMS_REGISTERED_USER AS fc ON tr.user_id = fc.employee_id
            WHERE tr.isDeleted = false
              AND tr.entity_id = :entity_id
              AND tr.travel_request_status = 'APPROVED'
              AND tr.book_advance_status = true
              AND tr.change_advance_status = false
              AND (:financial_year_id IS NULL OR tr.financial_year_id = :financial_year_id)
        `;

        const getAllData = await db.sequelize.query(baseQuery, {
            replacements: {
                entity_id,
                financial_year_id: financial_year_id && financial_year_id !== 'null' ? financial_year_id : null,
            },
            type: db.sequelize.QueryTypes.SELECT,
        });

        return res.status(200).send({
            code: 200,
            message: getAllData.length > 0
                ? "Fetched All Approved Travel Requests Successfully!"
                : "No Approved Travel Requests Found for Advance Booking.",
            data: getAllData || [],
        });
    } catch (error) {
        console.error('Error in getAllApprovedTravelRequests:', error);
        return res.status(500).send({ code: 500, message: error.message || "Server Error" });
    }
};

exports.createTravelAdvanceBooking = async (req, res) => {
    try {
        const { travel_id, total_amount, payment_type, bank_detail_id, entity_id, user_id, financial_year_id } = req.body;
        const existingBooking = await Advance_Travel_Booking.findOne({ where: { travel_request_id: travel_id } });

        if (existingBooking) {
            return res.status(400).send({ code: 400, message: "Advance Booking Already Created!" });
        }

        const newBooking = await Advance_Travel_Booking.create({
            travel_request_id: travel_id,
            total_amount,
            payment_type,
            bank_detail_id,
            entity_id,
            user_id,
            financial_year_id,
        });

        if (newBooking) {
            await Travel_model.update(
                { change_advance_status: true },
                { where: { id: travel_id } }
            );
            return res.status(200).send({ code: 200, message: "Advance Booking Created Successfully!", data: newBooking });
        }
        return res.status(400).send({ code: 400, message: "Failed to create advance booking" });
    } catch (error) {
        console.error('Error in createTravelAdvanceBooking:', error);
        return res.status(500).send({ code: 500, message: error.message || "Server Error" });
    }
};

exports.getAllTravelAdvanceBooking = async (req, res) => {
    try {
        const { entity_id, financial_year_id } = req.body;

        if (!entity_id) {
            return res.status(400).send({
                code: 400,
                message: "Invalid or missing entity_id",
            });
        }

        const query = `
            SELECT
                fc.employee_id AS employee_id,
                tr.entity_id AS entity_id,
                tr.travel_request_number,
                fc.first_name AS first_name,
                fc.last_name AS last_name,
                ft.total_amount AS advance_total_amount,
                ft.payment_type,
                ft.status,
                ft.travel_request_id,
                tr.department_id
            FROM FINANCE_TRAVEL_ADVANCE_BOOKING AS ft
            LEFT JOIN ESS_TRAVEL_REQUEST AS tr ON tr.id = ft.travel_request_id
            LEFT JOIN HRMS_REGISTERED_USER AS fc ON tr.user_id = fc.employee_id
            WHERE (tr.isDeleted = false OR tr.id IS NULL)
              AND ft.isDeleted = false
              AND ft.entity_id = :entity_id
              AND (:financial_year_id IS NULL OR ft.financial_year_id = :financial_year_id)
        `;

        const getAllData = await db.sequelize.query(query, {
            replacements: {
                entity_id,
                financial_year_id: financial_year_id && financial_year_id !== 'null' ? financial_year_id : null,
            },
            type: db.sequelize.QueryTypes.SELECT,
        });

        return res.status(200).send({
            code: 200,
            message: getAllData.length > 0
                ? "Fetched All Advance Booking Data Successfully!"
                : "No Advance Booking Data Found.",
            data: getAllData || [],
        });
    } catch (error) {
        console.error('Error in getAllTravelAdvanceBooking:', error);
        return res.status(500).send({ code: 500, message: error.message || "Server Error" });
    }
};
