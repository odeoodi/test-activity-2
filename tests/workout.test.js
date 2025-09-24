const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const api = supertest(app);
const User = require("../models/userModel");
const Workout = require("../models/workoutModel");
const workouts = require("./data/workouts.js");

let token = null;

beforeAll(async () => {
  await User.deleteMany({});
  const result = await api
    .post("/api/user/signup")
    .send({ email: "mattiv@matti.fi", password: "R3g5T7#gh" });
  token = result.body.token;
});

describe("when there is initially some workouts saved", () => {
  beforeEach(async () => {
    await Workout.deleteMany({});
    await api
      .post("/api/workouts")
      .set("Authorization", "bearer " + token)
      .send(workouts[0])
      .send(workouts[1]);
  });

  describe("When a client requests the workouts", () => {
    it("should return the workouts in JSON format", async () => {
      await api
        .get("/api/workouts")
        .set("Authorization", "bearer " + token)
        .expect(200)
        .expect("Content-Type", /application\/json/);
    });
  });

  describe("When a new workout is added", () => {
    it("should successfully save the new workout", async () => {
      await api
        .post("/api/workouts")
        .set("Authorization", "bearer " + token)
        .send(workouts[0])
        .expect(201);
    });
  });
});
describe("Given there is an existing workout", () => {
  let workoutToDelete;

    beforeEach(async () => {
      await Workout.deleteMany({});
  
      const response = await api
        .post("/api/workouts")
        .set("Authorization", "bearer " + token)
        .send(workouts[0]);
    
      workoutToDelete = response.body; // Save the created workout for deletion
      console.log(workoutToDelete._id)
    });

  describe("When a client sends a DELETE request to remove that workout", () => {
    it("should delete the workout and return status 204", async () => {
      await api
        .delete(`/api/workouts/${workoutToDelete._id}`)
        .set("Authorization", "bearer " + token)
        .expect(204);

      const workoutsAfterDelete = await api
        .get("/api/workouts")
        .set("Authorization", "bearer " + token);

      const ids = workoutsAfterDelete.body.map((w) => w._id);
      expect(ids).not.toContain(workoutToDelete._id);
    });
  });
});

describe("Given there is an existing workout", () => {
  let existingWorkout;

  beforeEach(async () => {
    await Workout.deleteMany({});

    const response = await api
      .post("/api/workouts")
      .set("Authorization", "bearer " + token)
      .send(workouts[0]);

    existingWorkout = response.body;
    console.log("Updating workout with ID:", existingWorkout._id);

  });

  describe("When a client sends a PUT request with updated fields", () => {
    it("should update the workout and return the updated object with status 200", async () => {
      const updatedFields = workouts[2];
      console.log("Updating workout with ID:", existingWorkout._id);
      const response = await api
        .put(`/api/workouts/${existingWorkout._id}`)
        .set("Authorization", "bearer " + token)
        .send(updatedFields)
        .expect(200)
        .expect("Content-Type", /application\/json/);

      expect(response.body.title).toBe(updatedFields.title);
      expect(response.body.reps).toBe(updatedFields.reps);
      expect(response.body.load).toBe(updatedFields.load);
      expect(response.body._id).toBe(existingWorkout._id); // Ensure it's the same workout
    });
  });
});

describe("Given there is an existing workout", () => {
  let createdWorkout;

  beforeEach(async () => {
    await Workout.deleteMany({});

    const response = await api
      .post("/api/workouts")
      .set("Authorization", "bearer " + token)
      .send(workouts[0]);

    createdWorkout = response.body;
  });

  describe("When a client requests that workout by its ID", () => {
    it("should return the correct workout with status 200", async () => {
      const response = await api
        .get(`/api/workouts/${createdWorkout._id}`)
        .set("Authorization", "bearer " + token)
        .expect(200)
        .expect("Content-Type", /application\/json/);

      expect(response.body._id).toBe(createdWorkout._id);
      expect(response.body.title).toBe(createdWorkout.title);
      expect(response.body.reps).toBe(createdWorkout.reps);
      expect(response.body.load).toBe(createdWorkout.load);
    });
  });
});

afterAll(() => {
  mongoose.connection.close();
});
