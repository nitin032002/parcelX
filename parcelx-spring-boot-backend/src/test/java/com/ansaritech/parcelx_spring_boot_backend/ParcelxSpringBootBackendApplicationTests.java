package com.ansaritech.parcelx_spring_boot_backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"spring.ai.model.chat=none",
		"spring.ai.model.image=none",
		"spring.ai.model.embedding=none",
		"spring.autoconfigure.exclude=org.springframework.ai.model.google.genai.autoconfigure.image.GoogleGenAiImageConnectionAutoConfiguration",
		"spring.datasource.url=jdbc:h2:mem:parcel-context-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.flyway.enabled=false",
		"spring.jpa.hibernate.ddl-auto=create-drop"
})
class ParcelxSpringBootBackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
