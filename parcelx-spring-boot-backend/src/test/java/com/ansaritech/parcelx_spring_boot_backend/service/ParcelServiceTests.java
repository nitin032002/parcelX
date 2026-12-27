package com.ansaritech.parcelx_spring_boot_backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.CreateParcelRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.Parcel;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatus;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStop;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStopType;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.exception.ParcelNotFoundException;
import com.ansaritech.parcelx_spring_boot_backend.repository.ParcelRepository;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import org.mockito.ArgumentCaptor;

@SpringBootTest(properties = {
		"spring.ai.model.chat=none",
		"spring.ai.model.image=none",
		"spring.ai.model.embedding=none",
		"spring.autoconfigure.exclude=org.springframework.ai.model.google.genai.autoconfigure.image.GoogleGenAiImageConnectionAutoConfiguration",
		"spring.datasource.url=jdbc:h2:mem:parcel-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
@Transactional
class ParcelServiceTests {

	@Autowired
	private ParcelService parcelService;
	@Autowired
	private UserAccountRepository userAccountRepository;
	@Autowired
	private ParcelRepository parcelRepository;
	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private PasswordEncoder passwordEncoder;
	@Autowired
	private EntityManager entityManager;
	@Autowired
	private ApplicationEventPublisher eventPublisher;
	@Autowired
	private PlatformTransactionManager transactionManager;
	@MockitoBean
	private MailGateway mailGateway;

	@Test
	void createsParcelAndFindsItByTrackingNumber() {
		UserAccount customer = createAccount("customer@example.com", UserRole.CUSTOMER);
		CreateParcelRequest request = new CreateParcelRequest(
				" Sender ", "111222333", "Recipient", "444555666",
				"1 Sender Street", "2 Recipient Avenue", new BigDecimal("2.50"), "Documents");

		ParcelResponse created = parcelService.create(request, customer.getEmail());
		entityManager.flush();
		entityManager.clear();
		ParcelResponse reloaded = parcelService.findMyParcels(customer.getEmail()).getFirst();
		ParcelTrackingResponse found = parcelService.findByTrackingNumber(created.trackingNumber(), customer.getEmail());

		assertThat(created.trackingNumber()).startsWith("PX");
		assertThat(created.senderName()).isEqualTo("Sender");
		assertThat(reloaded.senderName()).isEqualTo("Sender");
		assertThat(reloaded.senderPhone()).isEqualTo("111222333");
		assertThat(reloaded.pickupAddress()).isEqualTo("1 Sender Street");
		assertThat(reloaded.recipientName()).isEqualTo("Recipient");
		assertThat(reloaded.recipientPhone()).isEqualTo("444555666");
		assertThat(reloaded.deliveryAddress()).isEqualTo("2 Recipient Avenue");
		assertThat(parcelRepository.findByTrackingNumber(created.trackingNumber()).orElseThrow().getStops())
				.extracting(ParcelStop::getStopType)
				.containsExactlyInAnyOrder(ParcelStopType.PICKUP, ParcelStopType.DELIVERY);
		assertThat(created.status()).isEqualTo(ParcelStatus.BOOKED);
		assertThat(created.customerEmail()).isEqualTo(customer.getEmail());
		assertThat(found.trackingNumber()).isEqualTo(created.trackingNumber());
		assertThat(found.status()).isEqualTo(ParcelStatus.BOOKED);
		assertThat(found.statusHistory()).hasSize(1);
		assertThat(found.statusHistory().getFirst().actorRole()).isEqualTo(UserRole.CUSTOMER);
		assertThat(found.description()).isEqualTo("Documents");
	}

	@Test
	void customersCannotTrackParcelsOwnedByAnotherAccount() {
		UserAccount owner = createAccount("tracking-owner@example.com", UserRole.CUSTOMER);
		UserAccount otherCustomer = createAccount("tracking-other@example.com", UserRole.CUSTOMER);
		ParcelResponse created = parcelService.create(createRequest(), owner.getEmail());

		assertThatThrownBy(() -> parcelService.findByTrackingNumber(created.trackingNumber(), otherCustomer.getEmail()))
				.isInstanceOf(ParcelNotFoundException.class);
	}

	@Test
	void registrationAndLoginRequireEmailOtpBeforeIssuingJwt() throws Exception {
		String email = "new-customer@example.com";
		String password = "customer-password-123";
		ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);

		mockMvc.perform(post("/api/auth/register")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.email").value(email))
				.andExpect(jsonPath("$.expiresInSeconds").value(300))
				.andExpect(jsonPath("$.accessToken").doesNotExist());
		verify(mailGateway).sendOtp(eq(email), otpCaptor.capture(), eq(5));

		mockMvc.perform(post("/api/auth/verify-otp")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"code\":\"" + otpCaptor.getValue() + "\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.role").value("CUSTOMER"))
				.andExpect(jsonPath("$.accessToken").isString());

		mockMvc.perform(post("/api/auth/login")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.email").value(email))
				.andExpect(jsonPath("$.accessToken").doesNotExist());
		verify(mailGateway, times(2)).sendOtp(eq(email), otpCaptor.capture(), eq(5));
		String loginOtp = otpCaptor.getAllValues().getLast();

		mockMvc.perform(post("/api/auth/verify-otp")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"code\":\"" + loginOtp + "\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.role").value("CUSTOMER"))
				.andExpect(jsonPath("$.tokenType").value("Bearer"))
				.andExpect(jsonPath("$.accessToken").isString());
	}

	@Test
	void otpVerificationLimitsIncorrectAttemptsAndDoesNotAcceptTheLockedCode() throws Exception {
		String email = "otp-lock@example.com";
		ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
		mockMvc.perform(post("/api/auth/register")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"password\":\"customer-password-123\"}"))
				.andExpect(status().isCreated());
		verify(mailGateway).sendOtp(eq(email), otpCaptor.capture(), eq(5));
		String correctOtp = otpCaptor.getValue();
		String incorrectOtp = correctOtp.equals("000000") ? "000001" : "000000";

		for (int attempt = 1; attempt < 5; attempt++) {
			mockMvc.perform(post("/api/auth/verify-otp")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"" + email + "\",\"code\":\"" + incorrectOtp + "\"}"))
					.andExpect(status().isBadRequest());
		}
		mockMvc.perform(post("/api/auth/verify-otp")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"code\":\"" + incorrectOtp + "\"}"))
			.andExpect(status().isTooManyRequests());
		mockMvc.perform(post("/api/auth/verify-otp")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"" + email + "\",\"code\":\"" + correctOtp + "\"}"))
			.andExpect(status().isBadRequest());
	}

	@Test
	void parcelUpdateEmailIsSentAfterTheDatabaseTransactionCommits() {
		Instant now = Instant.now();
		ParcelTrackingResponse parcel = new ParcelTrackingResponse(
				"PX1234567890ABCDEFGH", ParcelStatus.BOOKED, now, now,
				null, null, null, null, null, null, null, null,
				"event-owner@example.com", null, List.of(), List.of());
		TransactionTemplate transaction = new TransactionTemplate(transactionManager);
		transaction.setPropagationBehavior(TransactionTemplate.PROPAGATION_REQUIRES_NEW);

		transaction.execute(status -> {
			eventPublisher.publishEvent(new ParcelUpdateEmailEvent("event-owner@example.com", parcel));
			return null;
		});

		verify(mailGateway).sendParcelUpdate("event-owner@example.com", parcel);
	}

	@Test
	void adminLoginRejectsCustomersAndIssuesAdminJwt() throws Exception {
		String customerPassword = "customer-password-123";
		String adminPassword = "admin-password-123";
		createAccountWithPassword("admin-login-customer@example.com", UserRole.CUSTOMER, customerPassword);
		createAccountWithPassword("admin-login-admin@example.com", UserRole.ADMIN, adminPassword);

		mockMvc.perform(post("/api/auth/admin/login")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"admin-login-customer@example.com\",\"password\":\"" + customerPassword + "\"}"))
				.andExpect(status().isForbidden());

		mockMvc.perform(post("/api/auth/admin/login")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"email\":\"admin-login-admin@example.com\",\"password\":\"" + adminPassword + "\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.role").value("ADMIN"))
				.andExpect(jsonPath("$.accessToken").isString());
		verify(mailGateway, never()).sendOtp(
					eq("admin-login-admin@example.com"), anyString(), eq(5));
	}

	@Test
	void assignedCourierCanProgressParcelAndEachChangeIsRecorded() {
		UserAccount customer = createAccount("owner@example.com", UserRole.CUSTOMER);
		UserAccount otherCustomer = createAccount("other-owner@example.com", UserRole.CUSTOMER);
		UserAccount courier = createAccount("courier@example.com", UserRole.COURIER);
		UserAccount otherCourier = createAccount("other-courier@example.com", UserRole.COURIER);
		UserAccount admin = createAccount("workflow-admin@example.com", UserRole.ADMIN);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());

		assertThatThrownBy(() -> parcelService.assignCourier(created.trackingNumber(), customer.getEmail(), admin.getEmail()))
				.isInstanceOf(ResponseStatusException.class);
		ParcelResponse assigned = parcelService.assignCourier(created.trackingNumber(), courier.getEmail(), admin.getEmail());
		assertThat(assigned.assignedCourierEmail()).isEqualTo(courier.getEmail());
		assertThat(parcelService.findAssignedParcels(courier.getEmail()))
				.extracting(ParcelResponse::trackingNumber)
				.containsExactly(created.trackingNumber());
		assertThat(parcelService.findMyParcels(customer.getEmail()))
				.extracting(ParcelResponse::trackingNumber)
				.containsExactly(created.trackingNumber());
		assertThat(parcelService.findMyParcels(otherCustomer.getEmail())).isEmpty();

		assertThatThrownBy(() -> parcelService.updateCourierStatus(
				created.trackingNumber(), ParcelStatus.PICKED_UP, otherCourier.getEmail()))
				.isInstanceOf(AccessDeniedException.class);
		assertThatThrownBy(() -> parcelService.updateCourierStatus(
				created.trackingNumber(), ParcelStatus.IN_TRANSIT, courier.getEmail()))
				.isInstanceOf(ResponseStatusException.class);

		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.PICKED_UP, courier.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.IN_TRANSIT, courier.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.OUT_FOR_DELIVERY, courier.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.DELIVERED, courier.getEmail());

		ParcelTrackingResponse tracking = parcelService.findByTrackingNumber(created.trackingNumber(), customer.getEmail());
		assertThat(tracking.status()).isEqualTo(ParcelStatus.DELIVERED);
		assertThat(tracking.statusHistory()).extracting("status").containsExactly(
				ParcelStatus.BOOKED,
				ParcelStatus.PICKED_UP,
				ParcelStatus.IN_TRANSIT,
				ParcelStatus.OUT_FOR_DELIVERY,
				ParcelStatus.DELIVERED);
		assertThat(tracking.statusHistory().getLast().actorRole()).isEqualTo(UserRole.COURIER);
	}

	@Test
	void failedDeliveryCanBeRetriedAndAssignmentIsAuditedOnce() {
		UserAccount customer = createAccount("retry-customer@example.com", UserRole.CUSTOMER);
		UserAccount deliveryAgent = createAccount("retry-agent@example.com", UserRole.DELIVERY_AGENT);
		UserAccount admin = createAccount("retry-admin@example.com", UserRole.ADMIN);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());

		ParcelResponse assigned = parcelService.assignCourier(created.trackingNumber(), deliveryAgent.getEmail(), admin.getEmail());
		parcelService.assignCourier(created.trackingNumber(), deliveryAgent.getEmail(), admin.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.PICKED_UP, deliveryAgent.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.IN_TRANSIT, deliveryAgent.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.OUT_FOR_DELIVERY, deliveryAgent.getEmail());
		ParcelResponse failed = parcelService.updateCourierStatus(
				created.trackingNumber(), ParcelStatus.DELIVERY_FAILED, deliveryAgent.getEmail(), "Recipient unavailable");
		assertThat(failed.statusHistory().getLast().note()).isEqualTo("Recipient unavailable");

		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.OUT_FOR_DELIVERY, deliveryAgent.getEmail());
		ParcelResponse delivered = parcelService.updateCourierStatus(
				created.trackingNumber(), ParcelStatus.DELIVERED, deliveryAgent.getEmail());

		assertThat(assigned.assignmentHistory()).hasSize(1);
		assertThat(delivered.assignmentHistory()).hasSize(1);
		assertThat(delivered.statusHistory()).extracting("status").containsExactly(
				ParcelStatus.BOOKED,
				ParcelStatus.PICKED_UP,
				ParcelStatus.IN_TRANSIT,
				ParcelStatus.OUT_FOR_DELIVERY,
				ParcelStatus.DELIVERY_FAILED,
				ParcelStatus.OUT_FOR_DELIVERY,
				ParcelStatus.DELIVERED);
	}

	@Test
	void adminCancellationIsRecordedInTrackingHistory() {
		UserAccount customer = createAccount("cancel-customer@example.com", UserRole.CUSTOMER);
		UserAccount courier = createAccount("cancel-courier@example.com", UserRole.COURIER);
		UserAccount admin = createAccount("admin@example.com", UserRole.ADMIN);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());
		parcelService.assignCourier(created.trackingNumber(), courier.getEmail(), admin.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.PICKED_UP, courier.getEmail());

		ParcelResponse cancelled = parcelService.cancelParcel(created.trackingNumber(), admin.getEmail());

		assertThat(cancelled.status()).isEqualTo(ParcelStatus.CANCELLED);
		ParcelTrackingResponse tracking = parcelService.findByTrackingNumber(created.trackingNumber(), customer.getEmail());
		assertThat(tracking.statusHistory()).extracting("status")
				.containsExactly(ParcelStatus.BOOKED, ParcelStatus.PICKED_UP, ParcelStatus.CANCELLED);
		assertThat(tracking.statusHistory().getLast().actorRole()).isEqualTo(UserRole.ADMIN);
	}

	@Test
	void customerCannotCancelParcelAfterItHasBeenPickedUp() {
		UserAccount customer = createAccount("late-cancel-customer@example.com", UserRole.CUSTOMER);
		UserAccount courier = createAccount("late-cancel-courier@example.com", UserRole.COURIER);
		UserAccount admin = createAccount("late-cancel-admin@example.com", UserRole.ADMIN);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());
		parcelService.assignCourier(created.trackingNumber(), courier.getEmail(), admin.getEmail());
		parcelService.updateCourierStatus(created.trackingNumber(), ParcelStatus.PICKED_UP, courier.getEmail());

		assertThatThrownBy(() -> parcelService.cancelOwnParcel(created.trackingNumber(), customer.getEmail()))
				.isInstanceOf(ResponseStatusException.class)
				.hasMessageContaining("only before it has been picked up");
	}

	@Test
	void customerCannotAccessAdminOrCourierParcelEndpoints() throws Exception {
		mockMvc.perform(get("/api/admin/parcels").with(user("customer").roles("CUSTOMER")))
				.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/courier/parcels").with(user("customer").roles("CUSTOMER")))
				.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/admin/parcels").with(user("courier").roles("COURIER")))
				.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/courier/parcels").with(user("admin").roles("ADMIN")))
				.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/delivery/parcels").with(user("customer").roles("CUSTOMER")))
				.andExpect(status().isForbidden());
	}

	@Test
	void deliveryAgentCanUseCanonicalDeliveryRoute() throws Exception {
		UserAccount deliveryAgent = createAccount("canonical-agent@example.com", UserRole.DELIVERY_AGENT);

		mockMvc.perform(get("/api/delivery/parcels")
					.with(user(deliveryAgent.getEmail()).roles("DELIVERY_AGENT")))
				.andExpect(status().isOk());
	}

	@Test
	void adminCanAssignBookedParcelThroughCanonicalAssignmentRoute() throws Exception {
		UserAccount customer = createAccount("assignment-customer@example.com", UserRole.CUSTOMER);
		UserAccount deliveryAgent = createAccount("assignment-agent@example.com", UserRole.DELIVERY_AGENT);
		UserAccount admin = createAccount("assignment-admin@example.com", UserRole.ADMIN);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());

		mockMvc.perform(put("/api/admin/parcels/{trackingNumber}/assignment", created.trackingNumber())
					.with(user(admin.getEmail()).roles("ADMIN"))
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"deliveryAgentEmail\":\"" + deliveryAgent.getEmail() + "\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.assignedCourierEmail").value(deliveryAgent.getEmail()))
				.andExpect(jsonPath("$.assignmentHistory[0].assignedByEmail").value(admin.getEmail()));
	}

	@Test
	void customerParcelListRequiresAuthentication() throws Exception {
		mockMvc.perform(get("/api/parcels/mine"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void onlyAssignedCourierCanUpdateParcelThroughHttpEndpoint() throws Exception {
		UserAccount customer = createAccount("http-customer@example.com", UserRole.CUSTOMER);
		UserAccount courier = createAccount("http-courier@example.com", UserRole.COURIER);
		UserAccount otherCourier = createAccount("http-other-courier@example.com", UserRole.COURIER);
		UserAccount admin = createAccount("http-admin@example.com", UserRole.ADMIN);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());
		parcelService.assignCourier(created.trackingNumber(), courier.getEmail(), admin.getEmail());

		mockMvc.perform(patch("/api/courier/parcels/{trackingNumber}/status", created.trackingNumber())
					.with(user(courier.getEmail()).roles("COURIER"))
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"status\":\"PICKED_UP\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("PICKED_UP"));

		mockMvc.perform(patch("/api/courier/parcels/{trackingNumber}/status", created.trackingNumber())
					.with(user(otherCourier.getEmail()).roles("COURIER"))
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"status\":\"IN_TRANSIT\"}"))
				.andExpect(status().isForbidden());
	}

	@Test
	void customerCanCancelOnlyTheirOwnBookedParcelThroughHttpEndpoint() throws Exception {
		UserAccount customer = createAccount("cancel-owner@example.com", UserRole.CUSTOMER);
		UserAccount otherCustomer = createAccount("cancel-other@example.com", UserRole.CUSTOMER);
		ParcelResponse created = parcelService.create(createRequest(), customer.getEmail());

		mockMvc.perform(patch("/api/parcels/{trackingNumber}/cancel", created.trackingNumber())
					.with(user(otherCustomer.getEmail()).roles("CUSTOMER")))
				.andExpect(status().isForbidden());

		mockMvc.perform(patch("/api/parcels/{trackingNumber}/cancel", created.trackingNumber())
					.with(user(customer.getEmail()).roles("CUSTOMER")))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("CANCELLED"));

		assertThat(parcelService.findByTrackingNumber(created.trackingNumber(), customer.getEmail()).statusHistory().getLast().actorRole())
				.isEqualTo(UserRole.CUSTOMER);
	}

	private UserAccount createAccount(String email, UserRole role) {
		return userAccountRepository.save(new UserAccount(email, "test-password-hash", role));
	}

	private UserAccount createAccountWithPassword(String email, UserRole role, String password) {
		return userAccountRepository.save(new UserAccount(email, passwordEncoder.encode(password), role));
	}

	private CreateParcelRequest createRequest() {
		return new CreateParcelRequest(
				"Sender", "111222333", "Recipient", "444555666",
				"1 Sender Street", "2 Recipient Avenue", new BigDecimal("2.50"), null);
	}
}
